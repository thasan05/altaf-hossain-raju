import type { Metadata } from "next";
import { adminRedirectPath } from "@/lib/auth/token";
import { SignInForm } from "@/components/admin/Forms";
import "../admin.css";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  return (
    <main className="admin sign-in">
      <h1>Sign in to edit the site</h1>
      <SignInForm redirectTo={adminRedirectPath((await searchParams).redirect)} />
    </main>
  );
}
