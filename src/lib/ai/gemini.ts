import { GoogleGenAI } from "@google/genai";

export interface AggregatedStats {
  range: string;
  totalLoggedDays: number;
  focusDays: number;
  distractionDays: number;
  missedDays: number;
  consistencyPercentage: number;
  currentStreak: number;
  recentActivities: string[];
}

export interface GoalContext {
  title: string;
  description: string;
}

export class CoachError extends Error {
  type: "RATE_LIMIT" | "AUTH_ERROR" | "NO_DATA" | "UNKNOWN";

  constructor(type: "RATE_LIMIT" | "AUTH_ERROR" | "NO_DATA" | "UNKNOWN", message: string) {
    super(message);
    this.name = "CoachError";
    this.type = type;
  }
}

/**
 * Isolated service function wrapping the Gemini Developer API call.
 * This structure keeps our route handler clean and allows swapping providers later
 * without rewriting Next.js API routing.
 */
export async function generateCoachSummary(
  stats: AggregatedStats,
  goal: GoalContext
): Promise<{ summary: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new CoachError("AUTH_ERROR", "GEMINI_API_KEY is not configured on the server.");
  }

  try {
    // Explicitly configure vertexai: false to bypass
    // auto-detection of ambient Google Cloud project credentials on the host machine.
    const ai = new GoogleGenAI({
      apiKey,
      vertexai: false,
    });

    const systemInstruction = `You are an elite, professional productivity and accountability coach. 
Analyze the user's progress statistics and recent logged activities for their active goal: "${goal.title}" (${goal.description || "no description"}).
Your task is to summarize their consistency pattern for the selected timeframe: ${stats.range}.
Provide a concise, encouraging but honest feedback. Highlight what went well and call out distraction/missed patterns constructively.
Keep your response to exactly 3 to 4 sentences. Tone should be motivational and direct. Do not use generic placeholders or markdown formats.`;

    const prompt = `User Stats:
- Timeframe: ${stats.range}
- Total Logged Days: ${stats.totalLoggedDays}
- Focus Days (advanced goal): ${stats.focusDays}
- Distraction Days (wasted momentum): ${stats.distractionDays}
- Missed Days (skipped completely): ${stats.missedDays}
- Consistency: ${stats.consistencyPercentage}%
- Current Streak: ${stats.currentStreak} days

Recent log entries (date: status - activity description):
${stats.recentActivities.length > 0 ? stats.recentActivities.join("\n") : "No logs recorded during this period."}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const summaryText = response.text;
    if (!summaryText) {
      throw new CoachError("UNKNOWN", "Received empty response text from Gemini API.");
    }

    return { summary: summaryText.trim() };
  } catch (error: any) {
    console.error("Gemini Service Error:", error);

    if (error instanceof CoachError) {
      throw error;
    }

    const status = error.status || error.statusCode;
    const isRateLimit = status === 429 || error.message?.includes("429") || error.message?.includes("Quota");
    const isAuth = status === 401 || error.message?.includes("401") || error.message?.includes("invalid authentication credentials") || error.message?.includes("API key");

    if (isRateLimit) {
      throw new CoachError("RATE_LIMIT", "AI Coach is temporarily busy (rate limit hit). Please try again later.");
    }
    if (isAuth) {
      throw new CoachError("AUTH_ERROR", "Invalid or unauthorized Gemini API key configured.");
    }
    throw new CoachError("UNKNOWN", error.message || "Failed to generate AI Coach summary.");
  }
}

