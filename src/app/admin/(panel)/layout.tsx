import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { NavLink } from "@/components/admin/NavLink";
import { Search } from "@/components/admin/Search";
import { docKeys, schema } from "@/content/schema";
import { requireAdminSession } from "@/lib/auth/session";
import { searchEntries } from "@/lib/cms/overview";
import { getDrafts, getStates } from "@/lib/cms/store";
import { queryOne } from "@/lib/db/client";
import "../admin.css";

export const metadata: Metadata = { title: "Site admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const me = await requireAdminSession();
  const [states, drafts] = await Promise.all([getStates(), getDrafts()]);
  const unread = Number((await queryOne<{ n: string }>(`SELECT COUNT(*)::text AS n FROM cms_messages WHERE is_read IS NOT TRUE`))?.n ?? 0);
  const groups = [...new Set(docKeys.map((k) => schema[k].group))];
  return (
    <div className="admin panel">
      <aside>
        <Link href="/admin" className="panel-title">Site admin</Link>
        <Search entries={searchEntries(drafts)} />
        <nav aria-label="Admin">
          <ul>
            <li><NavLink href="/admin">Overview</NavLink></li>
            <li><NavLink href="/admin/messages">Messages{unread > 0 && <b>{unread} new</b>}</NavLink></li>
            <li><NavLink href="/admin/photos">Photos</NavLink></li>
          </ul>
          {groups.map((g) => (
            <div key={g}><h2>{g}</h2><ul>
              {docKeys.filter((k) => schema[k].group === g).map((k) => <li key={k}><NavLink href={`/admin/edit/${k}`}>{schema[k].title}{states.find((s) => s.key === k)?.hasDraft && <b>Draft</b>}</NavLink></li>)}
            </ul></div>
          ))}
          <h2>Account</h2>
          <ul><li><NavLink href="/admin/activity">Activity</NavLink></li><li><NavLink href="/admin/account">Password</NavLink></li><li><NavLink href="/admin/people">Who can sign in</NavLink></li><li><NavLink href="/admin/backup">Backup</NavLink></li></ul>
        </nav>
        <form action={signOut}><p>Signed in as {me.name}</p><button className="plain">Sign out</button></form>
      </aside>
      <main>{children}</main>
    </div>
  );
}
