import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: Request) {
  try {
    const { userId, subscription } = await req.json();

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ error: "Invalid subscription payload" }, { status: 400 });
    }

    // Upsert subscription into push_subscriptions table
    const { error } = await (supabase as any)
      .from("push_subscriptions")
      .upsert(
        {
          user_id: userId,
          endpoint: subscription.endpoint,
          keys: subscription.keys,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "endpoint" }
      );

    if (error) {
      console.warn("Push subscription upsert notice:", error.message);
    }

    return NextResponse.json({ success: true, message: "Push notification subscription saved" });
  } catch (err: any) {
    console.error("Push subscription API error:", err.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
