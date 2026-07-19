import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log(`[Proxy] Intercepted Request: ${request.method} ${pathname}`);
  
  const { response, user } = await updateSession(request);
  console.log(`[Proxy] updateSession output. User present: ${!!user} (${user ? user.email : "none"})`);

  const isProtectedRoute =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/accountability") ||
    pathname.startsWith("/history") ||
    pathname.startsWith("/settings");

  // Retrieve environment variables availability
  const hasKeys = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && 
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  // If Supabase environment is configured, enforce strict server-side session checks
  if (isProtectedRoute) {
    console.log(`[Proxy] Accessing protected route: ${pathname}. hasKeys: ${hasKeys}`);
    if (hasKeys) {
      if (!user) {
        console.log(`[Proxy] Denied! No user session. Redirecting to /auth`);
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      console.log(`[Proxy] Allowed! User authenticated.`);
    } else {
      // In local dev mode without keys, warn and allow access to bypass blocker
      console.log(`[Proxy] No credentials in env. Node env: ${process.env.NODE_ENV}`);
      if (process.env.NODE_ENV !== "development") {
        console.log(`[Proxy] Redirecting non-dev missing keys request to /auth`);
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      console.log(`[Proxy] Bypassing auth check in local dev without keys.`);
    }
  }

  // Redirect users already authenticated away from auth portal
  if (pathname === "/auth" && user && hasKeys) {
    console.log(`[Proxy] Authenticated user on /auth. Redirecting to /dashboard`);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api/notifications/unsubscribe (public endpoint — no session needed)
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|api/notifications/unsubscribe|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
