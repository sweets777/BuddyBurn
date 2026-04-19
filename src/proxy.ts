import { NextResponse, type NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/onboarding", "/pet-select", "/goals", "/history"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = request.cookies.get("bb_session")?.value;

  const isProtected = protectedPaths.some((prefix) => pathname.startsWith(prefix));
  if (isProtected && !session) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  if (pathname === "/auth" && session) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
