import { query } from "./client";

/**
 * Tables for this admin panel. The ones starting with cms_ are new. Content tables
 * from the earlier panel are only read (see lib/legacy.ts), never changed or dropped.
 */
export const statements = [
  `CREATE TABLE IF NOT EXISTS cms_documents (
    key TEXT PRIMARY KEY, draft JSONB, published JSONB,
    draft_saved_at TIMESTAMPTZ, published_at TIMESTAMPTZ, updated_by TEXT)`,
  // Counts every change to a part, so an editor opened earlier can tell that it is out of date.
  `ALTER TABLE cms_documents ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS edited_in TEXT`,
  `CREATE TABLE IF NOT EXISTS cms_revisions (
    id BIGSERIAL PRIMARY KEY, key TEXT NOT NULL, content JSONB NOT NULL,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), published_by TEXT)`,
  `CREATE INDEX IF NOT EXISTS cms_revisions_key ON cms_revisions (key, id DESC)`,
  `CREATE TABLE IF NOT EXISTS cms_media (
    id TEXT PRIMARY KEY, filename TEXT NOT NULL, mime TEXT NOT NULL, width INT, height INT,
    size INT NOT NULL, bytes BYTEA NOT NULL, uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), uploaded_by TEXT)`,
  `CREATE TABLE IF NOT EXISTS cms_message_limits (
    ip TEXT PRIMARY KEY, attempts INT NOT NULL DEFAULT 0, window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE TABLE IF NOT EXISTS cms_messages (
    id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, organization TEXT, subject TEXT NOT NULL,
    message TEXT NOT NULL, is_read BOOLEAN DEFAULT FALSE, created_at TIMESTAMPTZ DEFAULT NOW())`,
  // These three exist already when the earlier panel was set up.
  `CREATE TABLE IF NOT EXISTS admin_users (
    id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'superadmin', created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW(), last_login_at TIMESTAMPTZ)`,
  `ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS sessions_from TIMESTAMPTZ`,
  `CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY, user_id TEXT, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT,
    details TEXT, ip_address TEXT, created_at TIMESTAMPTZ DEFAULT NOW())`,
];

let ready: Promise<void> | null = null;

/** Creates anything missing, once per server instance. Safe to call often. */
export function ensureSchema(): Promise<void> {
  ready ??= (async () => { for (const s of statements) await query(s); })().catch((e) => { ready = null; throw e; });
  return ready;
}
