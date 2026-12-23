import { notFound } from "next/navigation";
import { Editor } from "@/components/admin/Editor";
import { isDocKey, schema } from "@/content/schema";
import { aiReady } from "@/lib/ai";
import { requireAdminSession } from "@/lib/auth/session";
import { builtIn, getUploads } from "@/lib/cms/photos";
import { getDrafts, getRevisions, getStates } from "@/lib/cms/store";
import { when } from "@/lib/cms/when";

export const maxDuration = 60; // writing help can take a while

export default async function Edit({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<{ open?: string | string[] }> }) {
  await requireAdminSession();
  const { key } = await params;
  const { open } = await searchParams;
  const entry = typeof open === "string" && /^\w+\.\d+$/.test(open) ? open : "";
  if (!isDocKey(key)) notFound();
  const state = (await getStates()).find((s) => s.key === key)!; // before the content, so its version is never newer than what is shown
  const [drafts, revisions, uploads] = await Promise.all([getDrafts(), getRevisions(key), getUploads()]);
  return (
    <Editor
      key={key + entry} docKey={key} writing={aiReady()} open={entry} schema={schema[key]} initial={drafts[key] as unknown as Record<string, unknown>}
      hasDraft={state.hasDraft} version={state.version} revisions={revisions.map((r) => ({ id: r.id, label: `${when(r.published_at)}${r.published_by ? ` by ${r.published_by}` : ""}` }))}
      photos={[...uploads.map((u) => ({ src: `/media/${u.id}`, name: u.filename })), ...builtIn]}
    />
  );
}
