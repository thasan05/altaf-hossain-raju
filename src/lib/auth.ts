import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  verifyAdminToken,
  type AdminSessionUser,
} from "./session-token";

export {
  SESSION_COOKIE_NAME,
  SessionSecretError,
  getSessionSecret,
  signAdminToken,
  verifyAdminToken,
  type AdminSessionUser,
} from "./session-token";

/**
 * Get currently authenticated admin user from cookies
 */
export async function getCurrentAdmin(): Promise<AdminSessionUser | null> {
  try {
    const cookieStore = await cookies();
    return await verifyAdminToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);
  } catch {
    return null;
  }
}

/**
 * Set HTTP-only secure cookie for the admin session
 */
export async function setAdminSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Clear admin session cookie
 */
export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
