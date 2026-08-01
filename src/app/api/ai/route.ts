import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { goalTitle, pillars } = await req.json();

    if (!goalTitle || !pillars || !Array.isArray(pillars) || pillars.length < 1 || pillars.length > 5) {
      return NextResponse.json(
        { error: "Goal title and between 1 and 5 action pillars are required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Safe, developer-friendly mock fallback for sandbox testing without configured keys
      return NextResponse.json({
        valid: true,
        feasibilityScore: 85,
        analysis: "Your goal and action pillars are highly focused and measurable. Setting clear daily constraints prevents cognitive fragmentation.",
        suggestions: [
          "Ensure 'daily action' occurs at similar times to form automatic neurological habit loops.",
          "Keep checking in with your accountability partner to maintain commitment accountability."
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
            content: "You are an elite productivity counselor. Analyze the user's goal and their daily action pillars (between 1 and 5). Return a JSON object containing: { valid: boolean, feasibilityScore: number (0-100), analysis: string, suggestions: string[] }."
          },
          {
            role: "user",
            content: `Goal: ${goalTitle}\nPillars:\n${pillars.map((p, i) => `${i + 1}. ${p}`).join("\n")}`
          }
        ],
        response_format: { type: "json_object" }
      }),
    });

    const data = await response.json();
    const result = JSON.parse(data.choices[0].message.content);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error("AI Route Error:", err.message);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
