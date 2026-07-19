import { NextRequest, NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

// Service-role client — only used server-side, never exposed to client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

function verifyUnsubscribeToken(
  token: string,
  secret: string,
): { userId: string; exp: number } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;

  // Re-derive expected signature
  const expectedSig = createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  // Constant-time comparison to prevent timing attacks
  try {
    const expectedBuf = Buffer.from(expectedSig);
    const actualBuf = Buffer.from(sigB64);
    if (expectedBuf.length !== actualBuf.length) return null;
    if (!timingSafeEqual(expectedBuf, actualBuf)) return null;
  } catch {
    return null;
  }

  // Decode payload
  try {
    const json = Buffer.from(
      payloadB64.replace(/-/g, "+").replace(/_/g, "/"),
      "base64",
    ).toString("utf8");
    const payload = JSON.parse(json) as { userId: string; exp: number };

    // Check expiry (48-hour window)
    if (payload.exp < Date.now()) return null;
    if (!payload.userId || typeof payload.userId !== "string") return null;

    return payload;
  } catch {
    return null;
  }
}

function buildConfirmationPage(success: boolean, reason?: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${success ? "Unsubscribed" : "Invalid Link"} — One Path</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: #f5f5f0;
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      background: #ffffff;
      border-radius: 16px;
      padding: 48px 40px;
      max-width: 440px;
      width: 100%;
      box-shadow: 0 2px 20px rgba(0,0,0,0.08);
      text-align: center;
    }
    .logo {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: #6b7280;
      text-transform: uppercase;
      font-family: monospace;
      margin-bottom: 32px;
    }
    .icon {
      width: 56px;
      height: 56px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      margin: 0 auto 20px;
      background: ${success ? "#f0fdf4" : "#fef2f2"};
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      color: #0a0a0a;
      margin-bottom: 10px;
      letter-spacing: -0.02em;
    }
    p {
      font-size: 14px;
      color: #6b7280;
      line-height: 1.6;
      margin-bottom: 24px;
    }
    .link {
      display: inline-block;
      font-size: 13px;
      font-weight: 600;
      color: #0a0a0a;
      text-decoration: none;
      border-bottom: 1px solid #0a0a0a;
      padding-bottom: 1px;
    }
  </style>
</head>
<body>
  <div class="card">
    <p class="logo">◆ One Path</p>
    <div class="icon">${success ? "✓" : "✕"}</div>
    <h1>${success ? "You're unsubscribed." : "Invalid or expired link."}</h1>
    <p>
      ${
        success
          ? "You've been removed from all One Path notification emails. You can re-enable them at any time from your Settings."
          : reason ?? "This unsubscribe link is invalid or has expired. Please use the link from your most recent email."
      }
    </p>
    <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "https://one-path-saas.vercel.app"}/settings" class="link">
      Manage Settings →
    </a>
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return new NextResponse(buildConfirmationPage(false, "No token provided."), {
      status: 400,
      headers: { "Content-Type": "text/html" },
    });
  }

  const secret = process.env.UNSUBSCRIBE_SECRET;
  if (!secret) {
    console.error("[unsubscribe] UNSUBSCRIBE_SECRET env var is not set.");
    return new NextResponse(buildConfirmationPage(false, "Server configuration error."), {
      status: 500,
      headers: { "Content-Type": "text/html" },
    });
  }

  const payload = verifyUnsubscribeToken(token, secret);
  if (!payload) {
    return new NextResponse(
      buildConfirmationPage(false, "This link is invalid or has expired (links expire after 48 hours)."),
      { status: 400, headers: { "Content-Type": "text/html" } },
    );
  }

  // Flip notifications_enabled = false using service role (bypasses RLS)
  const { error } = await supabase
    .from("profiles")
    .update({ notifications_enabled: false })
    .eq("id", payload.userId);

  if (error) {
    console.error("[unsubscribe] DB update failed:", error.message);
    return new NextResponse(
      buildConfirmationPage(false, "Something went wrong. Please try again or disable notifications in Settings."),
      { status: 500, headers: { "Content-Type": "text/html" } },
    );
  }

  console.log(`[unsubscribe] Disabled notifications for user ${payload.userId}`);

  return new NextResponse(buildConfirmationPage(true), {
    status: 200,
    headers: { "Content-Type": "text/html" },
  });
}

export const dynamic = "force-dynamic";
export const revalidate = 0;
