import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { authRoutes } from "@/config/auth-routes";

// Next.js runs this before the pages listed below. Visitors without a session
// cookie go straight to the login page. This is only a quick first check, without
// a database query: the cookie could be old or made up. The real check is
// requireUser() in src/lib/session.ts, which every private page uses.
export function proxy(request: NextRequest) {
  if (getSessionCookie(request)) return NextResponse.next();
  return NextResponse.redirect(new URL(authRoutes.login, request.url));
}

// Next.js reads this list during the build, so it must be written out. A test
// compares it with the navigation.
export const config = {
  matcher: [
    "/dashboard/:path*",
    "/career-vault/:path*",
    "/resume-studio/:path*",
    "/job-description-analyzer/:path*",
    "/application-tracker/:path*",
    "/profile/:path*",
  ],
};
