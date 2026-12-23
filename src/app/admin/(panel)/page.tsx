import Link from "next/link";
import { PublishAll } from "@/components/admin/Forms";
import { docKeys, schema } from "@/content/schema";
import { aiReady } from "@/lib/ai";
import { requireAdminSession } from "@/lib/auth/session";
import { siteChecks } from "@/lib/cms/overview";
import { getUploads } from "@/lib/cms/photos";
import { when } from "@/lib/cms/when";
import { getPublished, getStates } from "@/lib/cms/store";
import { query, queryOne } from "@/lib/db/client";

export default async function Overview() {
  await requireAdminSession();
  const [states, site, uploads, messages, activity] = await Promise.all([
    getStates(), getPublished(), getUploads(),
    queryOne<{ unread: string; month: string }>(`SELECT COUNT(*) FILTER (WHERE is_read IS NOT TRUE)::text AS unread, COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '30 days')::text AS month FROM cms_messages`),
    query<{ id: string; details: string | null; created_at: string }>(`SELECT id, details, created_at::text FROM activity_logs WHERE action <> 'AI_HELP' ORDER BY created_at DESC LIMIT 8`),
  ]);
  const drafts = states.filter((s) => s.hasDraft);
  const checks = siteChecks(site, uploads.map((u) => u.id));
  return (
    <>
      <header className="page-head"><h1>Overview</h1><p className="links"><a href="/admin/preview" target="_blank">Preview with drafts</a><a href="/" target="_blank">Open the live site</a></p></header>
      <dl className="facts">
        <div><dt><Link href="/admin/messages">Unread messages</Link></dt><dd>{messages?.unread ?? 0}</dd></div>
        <div><dt>Messages in the last 30 days</dt><dd>{messages?.month ?? 0}</dd></div>
        <div><dt>Drafts waiting</dt><dd>{drafts.length}</dd></div>
        <div><dt><Link href="/admin/photos">Uploaded photos</Link></dt><dd>{uploads.length}</dd></div>
      </dl>
      <PublishAll count={drafts.length} />
      <div className="two">
        <section>
          <h2>Worth a look</h2>
          {checks.length === 0 ? <p className="lead">Nothing needs attention.</p> : <ul className="rows">{checks.map((c) => <li key={c.key + c.text}><Link href={`/admin/edit/${c.key}`}>{schema[c.key].title}</Link><span>{c.text}</span></li>)}</ul>}
          {!aiReady() && <p className="help">Writing help is off. Add ANTHROPIC_API_KEY in Vercel to turn it on.</p>}
        </section>
        <section>
          <h2>Recent activity</h2>
          {activity.length === 0 ? <p className="lead">Nothing yet.</p> : <ul className="rows">{activity.map((a) => <li key={a.id}>{a.details}<span>{when(a.created_at)}</span></li>)}</ul>}
        </section>
      </div>
      <h2>All parts of the site</h2>
      <table>
        <thead><tr><th>Part of the site</th><th>Status</th><th>Last published</th></tr></thead>
        <tbody>
          {docKeys.map((k) => { const s = states.find((x) => x.key === k)!; return (
            <tr key={k}><td><Link href={`/admin/edit/${k}`}>{schema[k].title}</Link></td><td>{s.hasDraft ? <b className="tag">Draft waiting</b> : s.publishedAt ? "Published" : "Original text"}</td><td>{s.publishedAt ? when(s.publishedAt) : "Never edited"}</td></tr>
          ); })}
        </tbody>
      </table>
    </>
  );
}
