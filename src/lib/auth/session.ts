import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import { SESSION_COOKIE_NAME, signAdminToken, verifyAdminToken, type AdminSessionUser } from "./token";

export async function setAdminSession(user: AdminSessionUser) {
  (await cookies()).set(SESSION_COOKIE_NAME, await signAdminToken(user), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
}

/**
 * The signed cookie, checked against the account it belongs to, so removing a
 * person or changing a password ends their other sessions at once.
 */
export const getAdminSession = cache(async (): Promise<AdminSessionUser | null> => {
  const session = await verifyAdminToken((await cookies()).get(SESSION_COOKIE_NAME)?.value);
  if (!session) return null;
  await ensureSchema();
  const user = await queryOne<{ email: string; name: string; role: string; since: string | null }>(
    `SELECT email, name, role, EXTRACT(EPOCH FROM sessions_from)::text AS since FROM admin_users WHERE id = $1`, [session.id]);
  // The token's time is in whole seconds, so round the account's time down as well.
  if (!user || session.issuedAt < Math.floor(Number(user.since ?? 0))) return null;
  return { id: session.id, email: user.email, name: user.name, role: user.role };
});

/** For admin pages: check the session before reading any data. */
export async function requireAdminSession(): Promise<AdminSessionUser> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/leave"); // clears a cookie that no longer counts
  return session;
}

export async function removeAdminSession() {
  (await cookies()).delete(SESSION_COOKIE_NAME);
}
