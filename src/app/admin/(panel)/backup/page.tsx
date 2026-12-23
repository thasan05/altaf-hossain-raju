import { RestoreForm } from "@/components/admin/Forms";
import { requireAdminSession } from "@/lib/auth/session";

export default async function Backup() {
  await requireAdminSession();
  return (
    <>
      <header className="page-head"><h1>Backup</h1></header>
      <p className="lead">One file with all the text and settings, including drafts. Uploaded photos are not in the file; they stay in the database.</p>
      <p><a className="button" href="/admin/backup-file" download>Download a backup</a></p>
      <h2>Load a backup</h2>
      <p className="lead">Everything in the file becomes a draft. Visitors see no change until you publish.</p>
      <RestoreForm />
    </>
  );
}
