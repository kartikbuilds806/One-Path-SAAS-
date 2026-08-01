// =============================================================
// send-notifications/index.ts — Supabase Edge Function
// Runs every ~20 minutes via Supabase Cron (pg_cron + pg_net).
// Sends Morning (07:00), Midday (12:30), Evening (21:00) emails
// per user per day, scoped to their IANA timezone.
// Uses Resend REST API via fetch — no npm SDK (Deno runtime).
// Uses service role key — never exposed client-side.
// =============================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// ── Types ────────────────────────────────────────────────────

interface Profile {
  id: string;
  name: string;
  timezone: string;
  notifications_enabled: boolean;
}

interface Goal {
  id: string;
  title: string;
  pillars: string[];
  goal_pillars?: Array<{
    title: string;
    position: number;
  }>;
}

interface DailyLog {
  date: string;
  status: "focus" | "distraction" | "missed";
}

// ── Constants ─────────────────────────────────────────────────

const WINDOWS = [
  { type: "morning", hour: 7, minute: 0 },
  { type: "midday", hour: 12, minute: 30 },
  { type: "evening", hour: 21, minute: 0 },
] as const;

const WINDOW_TOLERANCE_MIN = 10; // ±10 minutes

// ── HMAC helpers (Web Crypto — Deno native) ──────────────────

async function buildUnsubscribeToken(userId: string, secret: string): Promise<string> {
  const exp = Date.now() + 48 * 60 * 60 * 1000; // 48 h
  const payload = btoa(JSON.stringify({ userId, exp }))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const raw = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  const sig = btoa(String.fromCharCode(...new Uint8Array(raw)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");

  return `${payload}.${sig}`;
}

// ── Timezone helpers ─────────────────────────────────────────

function getLocalTime(timezone: string): { hour: number; minute: number; dateStr: string } {
  const now = new Date();
  // en-CA gives YYYY-MM-DD date string natively
  const dateStr = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(now);

  const hour = parseInt(parts.find((p) => p.type === "hour")?.value ?? "0", 10);
  const minute = parseInt(parts.find((p) => p.type === "minute")?.value ?? "0", 10);
  return { hour, minute, dateStr };
}

function matchesWindow(
  localHour: number,
  localMinute: number,
  targetHour: number,
  targetMinute: number,
): boolean {
  const localTotal = localHour * 60 + localMinute;
  const targetTotal = targetHour * 60 + targetMinute;
  return Math.abs(localTotal - targetTotal) <= WINDOW_TOLERANCE_MIN;
}

// ── Streak computation ───────────────────────────────────────

async function computeStreak(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  goalId: string,
  timezone: string,
): Promise<number> {
  const { data: logs } = await supabase
    .from("daily_logs")
    .select("date, status")
    .eq("user_id", userId)
    .eq("goal_id", goalId)
    .order("date", { ascending: false })
    .limit(365);

  if (!logs || logs.length === 0) return 0;

  const todayStr = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date());
  const logMap = new Map<string, string>(logs.map((l: DailyLog) => [l.date, l.status]));

  let streak = 0;
  const cursor = new Date(todayStr + "T12:00:00Z");

  for (let i = 0; i < 365; i++) {
    const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "UTC" }).format(cursor);
    if (logMap.get(dateKey) === "focus") {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// ── Email builders ───────────────────────────────────────────

function emailWrapper(content: string, unsubscribeUrl: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>One Path</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f0;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f0;padding:40px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.08);">
        <!-- Header -->
        <tr>
          <td style="background:#0a0a0a;padding:28px 36px;">
            <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:0.12em;color:#a3e635;text-transform:uppercase;font-family:monospace;">◆ ONE PATH</p>
          </td>
        </tr>
        <!-- Body -->
        <tr><td style="padding:36px;">
          ${content}
        </td></tr>
        <!-- Footer -->
        <tr>
          <td style="background:#f9f9f7;border-top:1px solid #ebebeb;padding:20px 36px;">
            <p style="margin:0;font-size:11px;color:#9ca3af;line-height:1.6;">
              You're receiving this because you have notifications enabled for your One Path account.<br/>
              <a href="${unsubscribeUrl}" style="color:#6b7280;text-decoration:underline;">Unsubscribe from all emails</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function buildMorningEmail(
  name: string,
  goal: Goal,
  partnerStatus: { partnerName: string; status: string } | null,
  unsubscribeUrl: string,
): { subject: string; html: string } {
  const isFlexible = goal.goal_pillars && goal.goal_pillars.length > 0;
  const pillarsToRender = isFlexible
    ? [...(goal.goal_pillars || [])].sort((a, b) => a.position - b.position).map((gp) => gp.title)
    : goal.pillars;

  const pillarsHtml = pillarsToRender
    .map(
      (p) =>
        `<span style="display:inline-block;background:#f0fdf4;color:#166534;font-size:11px;font-weight:600;padding:4px 10px;border-radius:20px;margin:2px 3px 2px 0;border:1px solid #bbf7d0;">${p}</span>`,
    )
    .join("");

  const partnerSection = partnerStatus
    ? `<div style="margin-top:20px;background:#fafaf9;border:1px solid #e5e7eb;border-radius:10px;padding:16px;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;">Partner Update</p>
        <p style="margin:0;font-size:14px;color:#374151;">
          <strong>${partnerStatus.partnerName}</strong> logged yesterday as
          <span style="font-weight:700;color:${partnerStatus.status === "focus" ? "#16a34a" : partnerStatus.status === "distraction" ? "#dc2626" : "#9ca3af"};">
            ${partnerStatus.status}
          </span>
        </p>
      </div>`
    : "";

  const content = `
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#0a0a0a;letter-spacing:-0.02em;">Good morning, ${name}.</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">Today is another day on your path. Here's your intention.</p>

    <div style="background:#0a0a0a;border-radius:12px;padding:24px;">
      <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.1em;color:#a3e635;text-transform:uppercase;">Active Goal</p>
      <p style="margin:0 0 14px;font-size:18px;font-weight:700;color:#ffffff;line-height:1.3;">${goal.title}</p>
      <div>${pillarsHtml.replace(/color:#166534/g, "color:#a3e635").replace(/background:#f0fdf4/g, "background:#1a1a1a").replace(/border:1px solid #bbf7d0/g, "border:1px solid #2d2d2d").replace(/color:#16a34a/g, "color:#a3e635")}</div>
    </div>

    ${partnerSection}

    <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;">Make today count. Log your progress tonight.</p>
  `;

  return {
    subject: `🌅 Morning Intention — ${goal.title}`,
    html: emailWrapper(content, unsubscribeUrl),
  };
}

function buildMiddayEmail(
  name: string,
  hasLoggedToday: boolean,
  dashboardUrl: string,
  unsubscribeUrl: string,
): { subject: string; html: string } {
  const content = `
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#0a0a0a;letter-spacing:-0.02em;">
      ${hasLoggedToday ? "You're on track, " + name + "." : "Hey " + name + ", don't forget."}
    </h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">
      ${hasLoggedToday
        ? "You've already logged today — great consistency. Keep the streak alive."
        : "You haven't logged today yet. A quick check-in keeps your streak alive."}
    </p>

    ${!hasLoggedToday
      ? `<a href="${dashboardUrl}" style="display:inline-block;background:#0a0a0a;color:#ffffff;font-size:13px;font-weight:700;padding:12px 24px;border-radius:8px;text-decoration:none;letter-spacing:0.04em;">Log Today's Progress →</a>`
      : `<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;padding:16px;display:inline-block;">
          <p style="margin:0;font-size:14px;font-weight:600;color:#166534;">✓ Today's log is complete</p>
        </div>`}

    <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;">Your evening reflection will arrive at 9:00 PM.</p>
  `;

  return {
    subject: hasLoggedToday ? "⏰ Midday check-in — you're on track!" : "⏰ Have you logged today?",
    html: emailWrapper(content, unsubscribeUrl),
  };
}

function buildEveningEmail(
  name: string,
  goal: Goal,
  todayLog: DailyLog | null,
  streak: number,
  unsubscribeUrl: string,
): { subject: string; html: string } {
  const statusColor =
    todayLog?.status === "focus"
      ? "#16a34a"
      : todayLog?.status === "distraction"
      ? "#dc2626"
      : "#9ca3af";

  const statusLabel = todayLog?.status ?? "not logged";
  const statusEmoji = todayLog?.status === "focus" ? "🎯" : todayLog?.status === "distraction" ? "⚡" : "—";

  const streakSection =
    streak > 0
      ? `<div style="display:inline-block;background:#fefce8;border:1px solid #fde68a;border-radius:10px;padding:12px 20px;margin-top:16px;">
          <p style="margin:0;font-size:13px;font-weight:700;color:#92400e;">🔥 ${streak}-day focus streak</p>
        </div>`
      : `<p style="margin-top:16px;font-size:13px;color:#9ca3af;">Start a new streak tomorrow — every path begins with one step.</p>`;

  const content = `
    <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#0a0a0a;letter-spacing:-0.02em;">Evening Reflection</h1>
    <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">Here's how today went on your path.</p>

    <div style="background:#fafaf9;border:1px solid #e5e7eb;border-radius:12px;padding:24px;">
      <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#6b7280;text-transform:uppercase;letter-spacing:0.08em;">Today's Status</p>
      <p style="margin:0;font-size:24px;font-weight:800;color:${statusColor};">${statusEmoji} ${statusLabel.charAt(0).toUpperCase() + statusLabel.slice(1)}</p>
      <p style="margin:8px 0 0;font-size:13px;color:#6b7280;">Goal: <strong style="color:#374151;">${goal.title}</strong></p>
    </div>

    ${streakSection}

    <p style="margin:24px 0 0;font-size:13px;color:#9ca3af;">Rest well, ${name}. Tomorrow is a fresh start.</p>
  `;

  return {
    subject: `🌙 Evening Reflection — ${streak > 0 ? streak + "-day streak" : "Day complete"}`,
    html: emailWrapper(content, unsubscribeUrl),
  };
}

// ── Resend sender ────────────────────────────────────────────

async function sendEmail(
  to: string,
  subject: string,
  html: string,
  resendApiKey: string,
): Promise<void> {
  const from =
    Deno.env.get("APP_ENV") === "production"
      ? "One Path <notifications@one-path-saas.vercel.app>"
      : "One Path <onboarding@resend.dev>";

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to, subject, html }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error ${res.status}: ${body}`);
  }
}

// ── Main handler ─────────────────────────────────────────────

Deno.serve(async (req) => {
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY")!;
    const appBaseUrl = Deno.env.get("APP_BASE_URL") ?? "https://one-path-saas.vercel.app";
    const unsubSecret = Deno.env.get("UNSUBSCRIBE_SECRET")!;

    // ── Test bypass (server-secret-gated) ────────────────────────
    // Reads TEST_BYPASS_SECRET from Supabase secrets (never from the request).
    // Uses a constant-time byte comparison to prevent timing attacks.
    // If the header matches exactly, skip the time-window check and use the
    // notification type from ?type= (morning | midday | evening), defaulting
    // to "evening". The dedupe log is still enforced as normal.
    const bypassSecret = Deno.env.get("TEST_BYPASS_SECRET") ?? "";
    const incomingBypass = req.headers.get("x-test-bypass") ?? "";

    function constantTimeEqual(a: string, b: string): boolean {
      const aBytes = new TextEncoder().encode(a);
      const bBytes = new TextEncoder().encode(b);
      if (aBytes.length !== bBytes.length) return false;
      let diff = 0;
      for (let i = 0; i < aBytes.length; i++) diff |= aBytes[i] ^ bBytes[i];
      return diff === 0;
    }

    // Bypass is active ONLY when:
    //   1. TEST_BYPASS_SECRET is set in Supabase secrets (non-empty), AND
    //   2. The incoming header value matches it exactly (constant-time)
    const isBypass =
      bypassSecret.length > 0 && constantTimeEqual(incomingBypass, bypassSecret);

    // Resolve forced notification type from query param (only used in bypass mode)
    const url = new URL(req.url);
    const forcedType = ["morning", "midday", "evening"].includes(
      url.searchParams.get("type") ?? "",
    )
      ? (url.searchParams.get("type") as "morning" | "midday" | "evening")
      : "evening"; // safe default
    // ─────────────────────────────────────────────────────────────

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    if (isBypass) {
      console.log(`[send-notifications] ⚠️  TEST BYPASS ACTIVE — forced type: "${forcedType}"`);
    }

    // Fetch all notification-enabled profiles
    const { data: profiles, error: profileErr } = await supabase
      .from("profiles")
      .select("id, name, timezone, notifications_enabled")
      .eq("notifications_enabled", true);

    if (profileErr) throw profileErr;
    if (!profiles || profiles.length === 0) {
      return new Response(JSON.stringify({ message: "No enabled profiles." }), { status: 200 });
    }

    const results: { userId: string; sent: string[]; skipped: string[]; error?: string }[] = [];

    for (const profile of profiles as Profile[]) {
      const userResult = { userId: profile.id, sent: [] as string[], skipped: [] as string[] };

      try {
        // Get user email via Admin API (auth.users is not queryable via .from())
        const { data: authData, error: authErr } = await supabase.auth.admin.getUserById(profile.id);
        if (authErr || !authData.user?.email) {
          console.warn(`[${profile.id}] Could not retrieve email: ${authErr?.message}`);
          results.push({ ...userResult, error: "No email" });
          continue;
        }
        const email = authData.user.email;

        // Compute user's local time
        const { hour, minute, dateStr: todayLocal } = getLocalTime(profile.timezone);

        // Build unsubscribe URL for this user
        const token = await buildUnsubscribeToken(profile.id, unsubSecret);
        const unsubscribeUrl = `${appBaseUrl}/api/notifications/unsubscribe?token=${encodeURIComponent(token)}`;
        const dashboardUrl = `${appBaseUrl}/dashboard`;

        // Fetch active goal (needed for all notification types)
        const { data: goals } = await supabase
          .from("goals")
          .select("id, title, pillars, goal_pillars(title, position)")
          .eq("user_id", profile.id)
          .eq("status", "active")
          .limit(1);

        const activeGoal: Goal | null = goals?.[0] ?? null;

        // ── Resolve which notification windows to process ────────
        // In bypass mode: use the single forced type, skipping time checks.
        // In normal mode: iterate all windows and match by local clock.
        const windowsToProcess: Array<"morning" | "midday" | "evening"> = isBypass
          ? [forcedType]
          : WINDOWS.filter((w) => matchesWindow(hour, minute, w.hour, w.minute)).map(
              (w) => w.type,
            );
        // ─────────────────────────────────────────────────────────

        for (const notifType of windowsToProcess) {
          // Idempotency / dedupe check — always runs, even in bypass mode.
          // This prevents double-sends when the Test button is clicked repeatedly.
          const { data: existing } = await supabase
            .from("notification_logs")
            .select("id")
            .eq("user_id", profile.id)
            .eq("notification_type", notifType)
            .eq("sent_date", todayLocal)
            .maybeSingle();

          if (existing) {
            userResult.skipped.push(isBypass ? `${notifType}:bypass-deduped` : notifType);
            continue;
          }

          // No active goal → skip (nothing meaningful to report)
          if (!activeGoal) {
            userResult.skipped.push(`${notifType}:no-goal`);
            continue;
          }

          // Fetch today's log
          const { data: todayLogs } = await supabase
            .from("daily_logs")
            .select("date, status")
            .eq("user_id", profile.id)
            .eq("goal_id", activeGoal.id)
            .eq("date", todayLocal)
            .maybeSingle();

          const todayLog: DailyLog | null = todayLogs ?? null;

          let subject = "";
          let html = "";

          if (notifType === "morning") {
            // Fetch partner's yesterday status
            let partnerStatus: { partnerName: string; status: string } | null = null;

            const { data: partnerships } = await supabase
              .from("partnerships")
              .select("sender_id, receiver_id")
              .eq("status", "active")
              .or(`sender_id.eq.${profile.id},receiver_id.eq.${profile.id}`)
              .limit(1);

            if (partnerships?.length) {
              const p = partnerships[0];
              const partnerId = p.sender_id === profile.id ? p.receiver_id : p.sender_id;

              // Yesterday in user's timezone
              const yesterdayDate = new Date();
              yesterdayDate.setDate(yesterdayDate.getDate() - 1);
              const yesterdayStr = new Intl.DateTimeFormat("en-CA", { timeZone: profile.timezone }).format(yesterdayDate);

              const { data: partnerProfile } = await supabase
                .from("profiles")
                .select("name")
                .eq("id", partnerId)
                .maybeSingle();

              const { data: partnerLog } = await supabase
                .from("daily_logs")
                .select("status")
                .eq("user_id", partnerId)
                .eq("date", yesterdayStr)
                .maybeSingle();

              if (partnerProfile && partnerLog) {
                partnerStatus = {
                  partnerName: partnerProfile.name,
                  status: partnerLog.status,
                };
              }
            }

            ({ subject, html } = buildMorningEmail(profile.name, activeGoal, partnerStatus, unsubscribeUrl));
          } else if (notifType === "midday") {
            ({ subject, html } = buildMiddayEmail(profile.name, !!todayLog, dashboardUrl, unsubscribeUrl));
          } else {
            // evening
            const streak = await computeStreak(supabase, profile.id, activeGoal.id, profile.timezone);
            ({ subject, html } = buildEveningEmail(profile.name, activeGoal, todayLog, streak, unsubscribeUrl));
          }

          // Send via Resend REST API
          await sendEmail(email, subject, html, resendKey);

          // Log successful send (UNIQUE constraint handles race conditions)
          await supabase.from("notification_logs").insert({
            user_id: profile.id,
            notification_type: notifType,
            sent_date: todayLocal,
          });

          userResult.sent.push(notifType);
          console.log(
            `[${profile.id}] ✓ Sent ${notifType} to ${email}${
              isBypass ? " [TEST BYPASS]" : ""
            }`,
          );
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[${profile.id}] ✗ Error: ${message}`);
        results.push({ ...userResult, error: message });
        continue;
      }

      results.push(userResult);
    }

    const summary = {
      processed: results.length,
      totalSent: results.reduce((n, r) => n + r.sent.length, 0),
      totalSkipped: results.reduce((n, r) => n + r.skipped.length, 0),
      errors: results.filter((r) => r.error).length,
    };

    console.log("[send-notifications] Run complete:", summary);
    return new Response(JSON.stringify({ ok: true, summary, results }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[send-notifications] Fatal error:", message);
    return new Response(JSON.stringify({ ok: false, error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
