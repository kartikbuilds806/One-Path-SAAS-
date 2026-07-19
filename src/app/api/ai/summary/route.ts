import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { goalTitle, logs } = await req.json();

    if (!goalTitle || !logs || !Array.isArray(logs)) {
      return NextResponse.json(
        { error: "Goal title and logs history are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Safe, developer-friendly mock fallback
      return NextResponse.json({
        summary: "This week showed strong focus commitments. Minor distractions occurred, but standard habit streaks remain solid.",
        patterns: "Focus days are highly aligned with early morning slots, whereas distractions occur later in evenings.",
        recommendations: [
          "Shift critical tasks to the morning to avoid late-day fatigue distraction triggers.",
          "Keep checking in with your partner for accountability support."
        ]
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are an AI productivity coach. Analyze the user's daily logs for the past week. Return a JSON object containing: { summary: string, patterns: string, recommendations: string[] }."
          },
          {
            role: "user",
            content: `Goal: ${goalTitle}\nLogs:\n${logs.map((l, i) => `${i + 1}. Status: ${l.status}, Action: ${l.actionText}`).join("\n")}`
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("AI Summary Route Error:", err.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
