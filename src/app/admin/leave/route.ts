import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth/session";
import { SESSION_COOKIE_NAME } from "@/lib/auth/token";

// Reached with a cookie whose account was removed or changed. Clearing it avoids a
// loop, because the proxy only sees that the signature is good.
export async function GET() {
  if (await getAdminSession()) return new NextResponse(null, { status: 307, headers: { Location: "/admin" } });
  const res = new NextResponse(null, { status: 307, headers: { Location: "/admin/login" } });
  res.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  return res;
}
