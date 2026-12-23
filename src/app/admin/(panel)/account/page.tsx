import { PasswordForm } from "@/components/admin/Forms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function Account() {
  await requireAdminSession();
  return <><header className="page-head"><h1>Password</h1></header><PasswordForm /></>;
}
