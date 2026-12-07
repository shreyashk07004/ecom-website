import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { SESSION_COOKIE, sessionCookieOptions, signSession, verifySession } from "./session";
import type { SessionUser } from "./types";

/** Current user, re-validated against the database (role changes apply immediately). */
export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const s = await verifySession(jar.get(SESSION_COOKIE)?.value);
  if (!s) return null;
  const user = await db.user.findUnique({ where: { id: s.id } });
  if (!user) return null;
  return { id: user.id, phone: user.phone, name: user.name, role: user.role === "ADMIN" ? "ADMIN" : "CUSTOMER" };
}

export async function requireUser(next = "/account"): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u) redirect("/login?next=/admin");
  if (u.role !== "ADMIN") redirect("/?denied=admin");
  return u;
}

/** For API routes / server actions: throws instead of redirecting. */
export async function assertAdmin(): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u || u.role !== "ADMIN") throw new Error("FORBIDDEN");
  return u;
}

export async function setSession(user: SessionUser) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, await signSession(user), sessionCookieOptions);
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}
