import { removePerson } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PersonForm } from "@/components/admin/Forms";
import { requireAdminSession } from "@/lib/auth/session";
import { when } from "@/lib/cms/when";
import { query } from "@/lib/db/client";

export default async function People() {
  const me = await requireAdminSession();
  const rows = await query<{ id: string; name: string; email: string; last_login_at: string | null }>(`SELECT id, name, email, last_login_at::text FROM admin_users ORDER BY name`);
  return (
    <>
      <header className="page-head"><h1>Who can sign in</h1></header>
      <p className="lead">Everyone here can edit and publish the whole site. Removing someone signs them out at once.</p>
      <table><thead><tr><th>Name</th><th>Last signed in</th><th><span className="hidden">Remove</span></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id}><td>{r.name}<span className="help">{r.email}</span></td><td>{r.last_login_at ? when(r.last_login_at) : "Never"}</td>
            <td>{r.id === me.id ? "You" : <form action={removePerson}><input type="hidden" name="id" value={r.id} /><ConfirmButton question={`Remove ${r.name}? They will be signed out and can't sign in again.`}>Remove</ConfirmButton></form>}</td></tr>
        ))}</tbody></table>
      <h2>Add someone</h2>
      <PersonForm />
    </>
  );
}
