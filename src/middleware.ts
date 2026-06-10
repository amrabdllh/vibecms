import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  API_ACCESS_RULES,
  PAGE_ACCESS_RULES,
  canAccessPath,
} from "@/lib/permissions";

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });

  // Public routes
  const publicRoutes = ["/login", "/api/auth", "/api/public", "/uploads"];
  const isPublicRoute = publicRoutes.some((route) => pathname.startsWith(route));

  if (isPublicRoute) {
    if (token && pathname === "/login") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Landing page is public
  if (pathname === "/") {
    return NextResponse.next();
  }

  // Protected routes require auth
  if (!token) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const role = typeof token.role === "string" ? token.role : "";

  if (pathname.startsWith("/api/")) {
    if (
      req.method === "GET" &&
      (pathname === "/api/menu" || pathname.startsWith("/api/menu/"))
    ) {
      return NextResponse.next();
    }

    if (!canAccessPath(pathname, role, API_ACCESS_RULES)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.next();
  }

  if (!canAccessPath(pathname, role, PAGE_ACCESS_RULES)) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/auth).*)"],
};
