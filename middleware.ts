import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

/**
 * First line of defence: role check for /admin and /api/admin, login check for /account.
 * Every admin page, server action and API route checks the role again on the server.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const user = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/admin")) {
    if (user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (!user) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname + search)}`, req.url));
    if (user.role !== "ADMIN") return NextResponse.redirect(new URL("/?denied=admin", req.url));
    return NextResponse.next();
  }

  if (pathname.startsWith("/account")) {
    if (!user) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname + search)}`, req.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/admin-print/:path*", "/api/admin/:path*", "/account/:path*"],
};
