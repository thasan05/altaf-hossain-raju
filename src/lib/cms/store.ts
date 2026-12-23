import { randomUUID } from "node:crypto";
import { defaults } from "@/content/built-in";
import { fromLegacy } from "@/content/convert";
import { cleanDoc, docKeys } from "@/content/schema";
import type { DocKey, SiteDocs } from "@/content/types";
import { hasDatabase, query, queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import { readLegacy } from "@/lib/legacy";

const NO_TABLE = "42P01";
const code = (e: unknown) => (e as { code?: string })?.code;

/** Stored content is checked again on the way out, so an old or damaged row falls back instead of breaking the page. */
function merge(base: SiteDocs, rows: { key: string; content: unknown }[]): SiteDocs {
  const site = structuredClone(base) as unknown as Record<string, unknown>;
  for (const row of rows) {
    if (!row.content || !(docKeys as string[]).includes(row.key)) continue;
    try { site[row.key] = cleanDoc(row.key as DocKey, row.content); }
    catch (e) { console.error(`[cms] Using the built-in "${row.key}" content:`, (e as Error).message); }
  }
  return site as unknown as SiteDocs;
}

/** Parts that were never published here come from the earlier panel's tables, or from the built-in content. */
async function starting(): Promise<SiteDocs> {
  const old = await readLegacy();
  return old ? fromLegacy(old) : defaults;
}

export async function getPublished(): Promise<SiteDocs> {
  if (!hasDatabase()) return defaults;
  try {
    const rows = await query<{ key: string; content: unknown }>(`SELECT key, published AS content FROM cms_documents WHERE published IS NOT NULL`)
      .catch((e) => { if (code(e) === NO_TABLE) return []; throw e; });
    return merge(rows.length === docKeys.length ? defaults : await starting(), rows);
  } catch (e) {
    console.error("[cms] Database unavailable, using built-in content:", (e as Error).message);
    return defaults;
  }
}

/** Admin only: what the site would look like if every draft were published. */
export async function getDrafts(): Promise<SiteDocs> {
  await ensureSchema();
  return merge(await starting(), await query(`SELECT key, COALESCE(draft, published) AS content FROM cms_documents`));
}

export interface DocState { key: DocKey; hasDraft: boolean; publishedAt: string | null; draftSavedAt: string | null }

export async function getStates(): Promise<DocState[]> {
  await ensureSchema();
  const rows = await query<{ key: string; has_draft: boolean; published_at: string | null; draft_saved_at: string | null }>(
    `SELECT key, draft IS NOT NULL AS has_draft, published_at, draft_saved_at FROM cms_documents`);
  const byKey = new Map(rows.map((r) => [r.key, r]));
  return docKeys.map((key) => {
    const r = byKey.get(key);
    return { key, hasDraft: r?.has_draft ?? false, publishedAt: r?.published_at ? String(r.published_at) : null, draftSavedAt: r?.draft_saved_at ? String(r.draft_saved_at) : null };
  });
}

export async function saveDraft(key: DocKey, value: unknown, by: string) {
  const doc = cleanDoc(key, value);
  await ensureSchema();
  await query(
    `INSERT INTO cms_documents (key, draft, draft_saved_at, updated_by) VALUES ($1, $2::jsonb, NOW(), $3)
     ON CONFLICT (key) DO UPDATE SET draft = EXCLUDED.draft, draft_saved_at = NOW(), updated_by = EXCLUDED.updated_by`,
    [key, JSON.stringify(doc), by]);
}

/** Publishes the saved draft and records it in the history, in one statement. */
export async function publishDraft(key: DocKey, by: string): Promise<boolean> {
  await ensureSchema();
  // The first time, keep what was on the site before, so it can be brought back.
  const seen = await queryOne(`SELECT 1 AS x FROM cms_revisions WHERE key = $1 LIMIT 1`, [key]);
  if (!seen) await query(`INSERT INTO cms_revisions (key, content, published_by) VALUES ($1, $2::jsonb, 'the earlier panel')`, [key, JSON.stringify((await starting())[key])]);
  const rows = await query(
    `WITH done AS (
       UPDATE cms_documents SET published = draft, draft = NULL, published_at = NOW(), updated_by = $2
       WHERE key = $1 AND draft IS NOT NULL RETURNING key, published)
     INSERT INTO cms_revisions (key, content, published_by) SELECT key, published, $2 FROM done RETURNING id`, [key, by]);
  return rows.length > 0;
}

export async function discardDraft(key: DocKey) {
  await ensureSchema();
  await query(`UPDATE cms_documents SET draft = NULL, draft_saved_at = NULL WHERE key = $1`, [key]);
}

export async function getRevisions(key: DocKey) {
  await ensureSchema();
  return query<{ id: string; published_at: string; published_by: string | null }>(
    `SELECT id::text, published_at::text, published_by FROM cms_revisions WHERE key = $1 ORDER BY id DESC LIMIT 20`, [key]);
}

/** Puts an earlier version back as a draft, so it can be checked before it goes live. */
export async function restoreRevision(key: DocKey, id: string, by: string): Promise<boolean> {
  await ensureSchema();
  const row = await queryOne<{ content: unknown }>(`SELECT content FROM cms_revisions WHERE key = $1 AND id = $2::bigint`, [key, id]);
  if (!row) return false;
  await saveDraft(key, row.content, by);
  return true;
}

export async function log(action: string, type: string, id: string, details: string, by: string) {
  await query(`INSERT INTO activity_logs (id, action, entity_type, entity_id, details, user_id) VALUES ($1,$2,$3,$4,$5,(SELECT id FROM admin_users WHERE LOWER(email) = LOWER($6)))`, [randomUUID(), action, type, id, details, by]);
}
