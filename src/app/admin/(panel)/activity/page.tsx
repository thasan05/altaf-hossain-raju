import { requireAdminSession } from "@/lib/auth/session";
import { when } from "@/lib/cms/when";
import { query } from "@/lib/db/client";

export default async function Activity() {
  await requireAdminSession();
  const rows = await query<{ id: string; details: string | null; performed_by: string | null; created_at: string }>(`SELECT a.id, a.details, u.name AS performed_by, a.created_at::text FROM activity_logs a LEFT JOIN admin_users u ON u.id = a.user_id WHERE a.action <> 'AI_HELP' ORDER BY a.created_at DESC LIMIT 100`);
  return (
    <>
      <header className="page-head"><h1>Activity</h1></header>
      <p className="lead">The last 100 changes, newest first.</p>
      <table><thead><tr><th>What happened</th><th>Who</th><th>When</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.id}><td>{r.details}</td><td>{r.performed_by}</td><td>{when(r.created_at)}</td></tr>)}</tbody></table>
    </>
  );
}
