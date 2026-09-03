import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log(`[Middleware] Intercepted Request: ${request.method} ${pathname}`);
  
  const { response, user } = await updateSession(request);
  console.log(`[Middleware] updateSession output. User present: ${!!user} (${user ? user.email : "none"})`);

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
    console.log(`[Middleware] Accessing protected route: ${pathname}. hasKeys: ${hasKeys}`);
    if (hasKeys) {
      if (!user) {
        console.log(`[Middleware] Denied! No user session. Redirecting to /auth`);
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      console.log(`[Middleware] Allowed! User authenticated.`);
    } else {
      // In local dev mode without keys, warn and allow access to bypass blocker
      console.log(`[Middleware] No credentials in env. Node env: ${process.env.NODE_ENV}`);
      if (process.env.NODE_ENV !== "development") {
        console.log(`[Middleware] Redirecting non-dev missing keys request to /auth`);
        return NextResponse.redirect(new URL("/auth", request.url));
      }
      console.log(`[Middleware] Bypassing auth check in local dev without keys.`);
    }
  }

  // Redirect users already authenticated away from auth portal
  if (pathname === "/auth" && user && hasKeys) {
    console.log(`[Middleware] Authenticated user on /auth. Redirecting to /dashboard`);
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/notifications/unsubscribe|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
