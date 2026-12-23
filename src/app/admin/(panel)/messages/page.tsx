import { deleteMessage, markMessage } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { requireAdminSession } from "@/lib/auth/session";
import { when } from "@/lib/cms/when";
import { query } from "@/lib/db/client";

interface Message { id: number; name: string; email: string; organization: string | null; subject: string; message: string; is_read: boolean | null; created_at: string }

export default async function Messages() {
  await requireAdminSession();
  const rows = await query<Message>(`SELECT id, name, email, organization, subject, message, is_read, created_at::text FROM cms_messages ORDER BY created_at DESC LIMIT 200`);
  return (
    <>
      <header className="page-head"><h1>Messages</h1></header>
      {rows.length === 0 && <p className="lead">No messages yet. Anything sent from the contact form appears here.</p>}
      <ul className="messages">
        {rows.map((m) => (
          <li key={m.id}>
            <h2>{m.name}{m.organization && <span>, {m.organization}</span>}</h2>
            <p className="help">{when(m.created_at)}{!m.is_read && <b className="tag">New</b>}</p>
            <p className="help">About: {m.subject}</p>
            <p className="message-text">{m.message}</p>
            <div className="row-buttons">
              <a href={`mailto:${encodeURIComponent(m.email)}`}>Reply to {m.email}</a>
              <form action={markMessage}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="read" value={String(!m.is_read)} /><button className="plain">{m.is_read ? "Mark as new" : "Mark as read"}</button></form>
              <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><ConfirmButton question={`Delete the message from ${m.name}? This can't be undone.`}>Delete</ConfirmButton></form>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
