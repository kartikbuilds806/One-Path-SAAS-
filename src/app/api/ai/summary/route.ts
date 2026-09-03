import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getZonedDateString } from "@/utils/date";
import { generateCoachSummary, AggregatedStats, CoachError } from "@/lib/ai/gemini";

export async function POST(req: NextRequest) {
  try {
    // 1. Auth session check matching portal pattern
    const authHeader = req.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized access: Bearer token missing" },
        { status: 401 }
      );
    }
    const token = authHeader.split(" ")[1];

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { error: "Supabase environment credentials not set on server." },
        { status: 500 }
      );
    }

    // Authenticate user via bearer token
    const authClient = createClient(supabaseUrl, supabaseAnonKey);
    const { data: { user }, error: authError } = await authClient.auth.getUser(token);

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized access: Invalid session" },
        { status: 401 }
      );
    }

    // 2. Parse request payload
    const { range } = await req.json();
    if (!range || !["Day", "Week", "Month", "Year"].includes(range)) {
      return NextResponse.json(
        { error: "A valid range (Day, Week, Month, or Year) is required." },
        { status: 400 }
      );
    }

    // Create an RLS-enforced user client passing the Authorization header
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });

    // 2.5 Rate limit check (max 10 AI summary requests per user per calendar day)
    const todayISO = new Date().toISOString().split("T")[0];
    const { count: dailyReqCount, error: countErr } = await userClient
      .from("ai_request_logs")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", `${todayISO}T00:00:00.000Z`);

    if (!countErr && typeof dailyReqCount === "number" && dailyReqCount >= 10) {
      return NextResponse.json(
        { error: "Daily AI request quota reached (10 requests/day). Please try again tomorrow." },
        { status: 429 }
      );
    }

    // 3. Fetch user's active goal
    const { data: goal, error: goalError } = await userClient
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();

    if (goalError) {
      console.error("Database error fetching goal:", goalError.message);
      return NextResponse.json(
        { error: "Database error fetching active goal." },
        { status: 500 }
      );
    }

    if (!goal) {
      return NextResponse.json(
        { error: "No active goal found. Please lock a focus path first." },
        { status: 400 }
      );
    }

    // 4. Fetch user's timezone from profiles
    const { data: profile, error: profileError } = await userClient
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .single();

    const userTimezone = profile?.timezone || "UTC";

    // 5. Calculate date boundaries in user's timezone
    const today = new Date();
    const todayStr = getZonedDateString(today, userTimezone);
    let startDateStr = todayStr;

    if (range === "Week") {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      startDateStr = getZonedDateString(d, userTimezone);
    } else if (range === "Month") {
      const d = new Date();
      d.setDate(d.getDate() - 29);
      startDateStr = getZonedDateString(d, userTimezone);
    } else if (range === "Year") {
      const d = new Date();
      d.setDate(d.getDate() - 364);
      startDateStr = getZonedDateString(d, userTimezone);

      // Squeeze range since goal start date if shorter
      if (goal.created_at) {
        const goalCreatedStr = getZonedDateString(new Date(goal.created_at), userTimezone);
        if (goalCreatedStr > startDateStr) {
          startDateStr = goalCreatedStr;
        }
      }
    }

    // 6. Fetch logs for this period
    const { data: logs, error: logsError } = await userClient
      .from("daily_logs")
      .select("*")
      .eq("goal_id", goal.id)
      .gte("date", startDateStr)
      .lte("date", todayStr)
      .order("date", { ascending: true });

    if (logsError) {
      console.error("Database error fetching daily logs:", logsError.message);
      return NextResponse.json(
        { error: "Database error fetching logs history." },
        { status: 500 }
      );
    }

    const nonNullLogs = logs || [];
    if (nonNullLogs.length === 0) {
      return NextResponse.json(
        { error: "Not enough log data recorded in this period to perform analysis." },
        { status: 400 }
      );
    }

    // 7. Aggregate statistics
    const totalLoggedDays = nonNullLogs.length;
    const focusDays = nonNullLogs.filter(l => l.status === "focus").length;
    const distractionDays = nonNullLogs.filter(l => l.status === "distraction").length;
    const missedDays = nonNullLogs.filter(l => l.status === "missed").length;
    
    const consistencyPercentage = totalLoggedDays > 0 
      ? Math.round((focusDays / totalLoggedDays) * 100) 
      : 0;

    // Calculate period focus streak
    let currentStreak = 0;
    const sortedLogs = [...nonNullLogs].sort((a, b) => b.date.localeCompare(a.date));
    
    let yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getZonedDateString(yesterday, userTimezone);

    const todayLog = sortedLogs.find(l => l.date === todayStr);
    const yesterdayLog = sortedLogs.find(l => l.date === yesterdayStr);

    let startIndex = -1;
    if (todayLog && todayLog.status === "focus") {
      startIndex = sortedLogs.indexOf(todayLog);
    } else if (yesterdayLog && yesterdayLog.status === "focus") {
      startIndex = sortedLogs.indexOf(yesterdayLog);
    }

    if (startIndex !== -1) {
      let streak = 0;
      let expectedDate = new Date(sortedLogs[startIndex].date);
      for (let i = startIndex; i < sortedLogs.length; i++) {
        const log = sortedLogs[i];
        const logDate = new Date(log.date);
        const diffTime = Math.abs(expectedDate.getTime() - logDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays > 1 && i > startIndex) break;

        if (log.status === "focus") {
          streak++;
          expectedDate = logDate;
        } else {
          break;
        }
      }
      currentStreak = streak;
    }

    // Format logs into compact list
    const recentActivities = nonNullLogs
      .slice(-15)
      .map(l => `${l.date}: ${l.status.toUpperCase()} - ${l.action_text || "No notes"}`);

    const statsPayload: AggregatedStats = {
      range,
      totalLoggedDays,
      focusDays,
      distractionDays,
      missedDays,
      consistencyPercentage,
      currentStreak,
      recentActivities,
    };

    // 8. Invoke Gemini Service
    const summary = await generateCoachSummary(statsPayload, {
      title: goal.title,
      description: goal.description || "",
    });

    // Record request entry for daily rate-limiting
    await userClient.from("ai_request_logs").insert({
      user_id: user.id,
      request_type: "summary",
    });

    return NextResponse.json(summary);
  } catch (err: any) {
    console.error("API route handler error:", err.message);

    let status = 500;
    let message = err.message || "Internal server error";

    if (err instanceof CoachError || err.name === "CoachError" || err.type) {
      message = err.message;
      if (err.type === "RATE_LIMIT") {
        status = 429;
      } else if (err.type === "AUTH_ERROR") {
        status = 401;
      } else if (err.type === "NO_DATA") {
        status = 400;
      }
    } else if (err.message?.includes("unauthorized") || err.message?.includes("401") || err.message?.includes("invalid authentication credentials")) {
      status = 401;
      message = "Invalid or unauthorized Gemini API key configured.";
    }

    return NextResponse.json(
      { error: message },
      { status }
    );
  }
}
