import { Role } from "@prisma/client";
import { NextResponse, type NextRequest } from "next/server";
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "./lib/auth/session-token";
import { roleHome } from "./lib/auth/role-home";

function isAuthPage(pathname: string): boolean {
  return pathname === "/login" || pathname === "/register";
}

function requiredRole(pathname: string): Role | null {
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return Role.ADMIN;
  if (pathname === "/vendor" || pathname.startsWith("/vendor/")) return Role.VENDOR;
  return null;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = verifySessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
  const authPage = isAuthPage(pathname);

  if (!token && authPage) return NextResponse.next();

  if (!token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (authPage) {
    return NextResponse.redirect(new URL(roleHome(token.role), request.url));
  }

  const role = requiredRole(pathname);
  if (role && token.role !== role) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-cm-path", `${pathname}${search}`);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/account/:path*", "/vendor/:path*", "/admin/:path*", "/login", "/register"],
};
