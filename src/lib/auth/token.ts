import { SignJWT, jwtVerify } from "jose";

/**
 * Session tokens. Kept free of next/headers so proxy.ts can share it with the
 * route handlers instead of carrying a second copy of the verification code.
 */

export const SESSION_COOKIE_NAME = "cms_session";
export const MIN_SECRET_LENGTH = 32;

export interface AdminSessionUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface VerifiedSession extends AdminSessionUser { issuedAt: number }

export class SessionSecretError extends Error {}

/**
 * Read the signing secret at request time, so a build never needs it and a
 * missing value only affects the admin area.
 */
export function getSessionSecret(): Uint8Array {
  const secret = process.env.CMS_JWT_SECRET?.trim() ?? "";
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new SessionSecretError(
      `CMS_JWT_SECRET is missing or shorter than ${MIN_SECRET_LENGTH} characters. Set it in the hosting environment and redeploy.`
    );
  }
  return new TextEncoder().encode(secret);
}

/**
 * Sign a JWT token for the admin user
 */
export async function signAdminToken(user: AdminSessionUser): Promise<string> {
  return await new SignJWT({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSessionSecret());
}

/**
 * Verify a JWT session token. Anything that cannot be verified, including when
 * no usable secret is configured, counts as signed out.
 */
export async function verifyAdminToken(
  token: string | undefined
): Promise<VerifiedSession | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSessionSecret(), {
      algorithms: ["HS256"],
    });
    if (!payload.id || !payload.email) {
      return null;
    }
    return {
      id: String(payload.id),
      email: String(payload.email),
      name: String(payload.name || "Administrator"),
      role: String(payload.role || "superadmin"),
      issuedAt: payload.iat ?? 0,
    };
  } catch {
    return null;
  }
}

/** Keep the page to open after sign-in inside the admin area. */
export function adminRedirectPath(value: unknown): string {
  return typeof value === "string" && /^\/admin(\/[\w-]+)*$/.test(value) ? value : "/admin";
}
