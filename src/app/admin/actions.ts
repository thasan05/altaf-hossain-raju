"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cleanDoc, ContentError, docKeys, isDocKey, schema } from "@/content/schema";
import { allowLoginAttempt, clearLoginAttempts, clientIp, LOGIN_WINDOW_MINUTES } from "@/lib/auth/login-limit";
import { AI_PER_HOUR, aiReady, askClaude, isAiAction, MAX_AI_TEXT } from "@/lib/ai";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { getAdminSession, removeAdminSession, setAdminSession } from "@/lib/auth/session";
import { adminRedirectPath, getSessionSecret, SessionSecretError } from "@/lib/auth/token";
import { ChangedError, discardDraft, log, publishDraft, restoreRevision, saveDraft, type Base } from "@/lib/cms/store";
import { query, queryOne } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";
import { imageKind } from "@/lib/cms/image";

export interface Result {
  ok?: string; error?: string;
  /** Sent back so the sign-in form keeps it. */
  username?: string;
  /** The saved version, for the next save from the same editor. */
  version?: number;
  /** The save was refused, because this part changed after the editor was opened. */
  changed?: { version: number; text: string };
}

/** Every action below starts here, because actions can be called without opening a page. */
async function admin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/leave");
  return session;
}

/** What the editor says it started from. Anything unexpected counts as out of date. */
const baseOf = (b: Base): Base => ({ version: Number.isInteger(b?.version) ? b.version : -1, tab: String(b?.tab ?? "").slice(0, 40) || "none" });

function problem(e: unknown, me?: string): Result {
  if (e instanceof ContentError) return { error: e.message };
  if (e instanceof ChangedError) return { changed: { version: e.version, text: `${!e.by || e.by === me ? "This page was changed in another window" : `${e.by} changed this page`} after you opened it here.` } };
  console.error("[admin]", e);
  return { error: "That didn't save. Check the connection and try again." };
}

const refreshSite = () => revalidatePath("/", "layout");

export async function signIn(_: Result, form: FormData): Promise<Result> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password.", username: email };
  try {
    getSessionSecret(); // refuse before looking at the password if a session can't be signed
    await ensureSchema();
    const ip = clientIp(await headers());
    if (!(await allowLoginAttempt(query as never, ip))) return { error: `Too many attempts. Try again in ${LOGIN_WINDOW_MINUTES} minutes.` };
    const user = await queryOne<{ id: string; email: string; name: string; password_hash: string; role: string }>(
      `SELECT id, email, name, password_hash, role FROM admin_users WHERE LOWER(email) = $1`, [email]);
    // Compare against something even when the user doesn't exist, so timing gives nothing away.
    const ok = await verifyPassword(password, user?.password_hash ?? "$2b$10$Ss3PenoAJa1zkHVzJEkMDe98q0nF0dX1ef.JXBm6TaHLRNNsryCpa");
    if (!user || !ok) return { error: "That email and password don't match.", username: email };
    await setAdminSession({ id: user.id, email: user.email, name: user.name, role: user.role });
    await clearLoginAttempts(query as never, ip);
    await query(`UPDATE admin_users SET last_login_at = NOW() WHERE id = $1`, [user.id]);
    await log("SIGN_IN", "account", user.id, "Signed in", user.email);
  } catch (e) {
    console.error("[auth]", (e as Error).message);
    return { error: e instanceof SessionSecretError ? "Sign-in isn't set up yet. CMS_JWT_SECRET is missing on the server." : "Sign-in isn't available right now. Try again shortly." };
  }
  redirect(adminRedirectPath(form.get("redirectTo")));
}

export async function signOut() {
  await removeAdminSession();
  redirect("/admin/login");
}

export async function changePassword(_: Result, form: FormData): Promise<Result> {
  const me = await admin();
  const next = String(form.get("next") ?? "");
  if (next.length < 12) return { error: "Use at least 12 characters." };
  if (next !== String(form.get("again") ?? "")) return { error: "The two new passwords don't match." };
  try {
    const ip = clientIp(await headers());
    if (!(await allowLoginAttempt(query as never, ip))) return { error: `Too many attempts. Try again in ${LOGIN_WINDOW_MINUTES} minutes.` };
    const user = await queryOne<{ password_hash: string }>(`SELECT password_hash FROM admin_users WHERE id = $1`, [me.id]);
    if (!user || !(await verifyPassword(String(form.get("current") ?? ""), user.password_hash))) return { error: "Your current password isn't right." };
    await query(`UPDATE admin_users SET password_hash = $1, updated_at = NOW(), sessions_from = NOW() WHERE id = $2`, [await hashPassword(next), me.id]);
    await setAdminSession(me); // this browser stays signed in, any other is signed out
    await clearLoginAttempts(query as never, ip);
    await log("PASSWORD", "account", me.id, "Changed the password", me.email);
    return { ok: "Password changed. Other devices are signed out." };
  } catch (e) { return problem(e); }
}

export async function saveDoc(key: string, value: unknown, publish: boolean, base: Base): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key)) return { error: "Unknown page." };
  try {
    let version = await saveDraft(key, value, me.email, baseOf(base));
    if (publish) { version = (await publishDraft(key, me.email)) ?? version; refreshSite(); }
    await log(publish ? "PUBLISH" : "SAVE_DRAFT", "content", key, `${publish ? "Published" : "Saved a draft of"} ${schema[key].title}`, me.email);
    revalidatePath("/admin", "layout");
    return { ok: publish ? "Published. The site now shows this version." : "Draft saved. Visitors still see the published version.", version };
  } catch (e) { return problem(e, me.email); }
}

/** Keeps work in progress while typing. Not logged, and unfinished work is left alone rather than reported as an error. */
export async function autosave(key: string, value: unknown, base: Base): Promise<Result & { unfinished?: string }> {
  const me = await admin();
  if (!isDocKey(key)) return { error: "Unknown page." };
  try {
    return { ok: "Draft saved.", version: await saveDraft(key, value, me.email, baseOf(base)) };
  } catch (e) { return e instanceof ContentError ? { unfinished: e.message } : problem(e, me.email); }
}

export async function writingHelp(action: string, text: string, label: string, note: string, max: number): Promise<{ text?: string; error?: string }> {
  const me = await admin();
  if (!aiReady()) return { error: "Writing help isn't set up. Add ANTHROPIC_API_KEY." };
  const value = String(text).trim();
  if (!isAiAction(action)) return { error: "Unknown request." };
  if (!value) return { error: "Write a few words or notes first." };
  if (value.length > MAX_AI_TEXT) return { error: "That text is too long. Try a shorter part." };
  try {
    const used = await queryOne<{ n: string }>(`SELECT COUNT(*)::text AS n FROM activity_logs WHERE action = 'AI_HELP' AND created_at > NOW() - INTERVAL '1 hour'`);
    if (Number(used?.n ?? 0) >= AI_PER_HOUR) return { error: `That's ${AI_PER_HOUR} requests this hour. Try again later.` };
    await log("AI_HELP", "content", action, "Asked for writing help", me.email);
  } catch (e) { return problem(e); }
  const limit = Number.isInteger(max) && max > 0 && max <= 2000 ? max : 600;
  return askClaude({ action, text: value, label: String(label).slice(0, 80), note: String(note).trim().slice(0, 400), max: limit });
}

const MAX_BACKUP = 1024 * 1024;

/** Loads a backup file as drafts. Everything is checked first, so a bad file changes nothing. */
export async function restoreBackup(_: Result, form: FormData): Promise<Result> {
  const me = await admin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a backup file first." };
  if (file.size > MAX_BACKUP) return { error: "That file is too big to be a backup of this site." };
  let content: Record<string, unknown>;
  try { content = JSON.parse(await file.text()).content; } catch { return { error: "That file isn't a backup from this panel." }; }
  if (!content || typeof content !== "object") return { error: "That file isn't a backup from this panel." };
  const keys = docKeys.filter((k) => Object.hasOwn(content, k));
  if (!keys.length) return { error: "That file has no content for this site." };
  try {
    for (const k of keys) {
      try { cleanDoc(k, content[k]); }
      catch (e) { if (e instanceof ContentError) return { error: `${schema[k].title}. ${e.message}` }; throw e; }
    }
    for (const k of keys) await saveDraft(k, content[k], me.email);
    await log("RESTORE", "content", "backup", `Loaded a backup as drafts (${keys.length} of ${docKeys.length} parts)`, me.email);
    revalidatePath("/admin", "layout");
    return { ok: `Loaded ${keys.length === 1 ? "1 part as a draft" : `${keys.length} parts as drafts`}. Check the preview, then publish.` };
  } catch (e) { return problem(e); }
}

export async function publishAll(): Promise<Result> {
  const me = await admin();
  let n = 0;
  try {
    for (const k of docKeys) if (await publishDraft(k, me.email)) n++;
    if (n) await log("PUBLISH", "content", "all", `Published ${n} ${n === 1 ? "part" : "parts"} at once`, me.email);
    refreshSite();
    revalidatePath("/admin", "layout");
    return { ok: n ? `Published ${n} ${n === 1 ? "part" : "parts"}.` : "There was nothing to publish." };
  } catch (e) { if (n) refreshSite(); return problem(e); }
}

export async function addPerson(_: Result, form: FormData): Promise<Result> {
  const me = await admin();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!name) return { error: "Enter their name." };
  if (password.length < 12) return { error: "Use at least 12 characters for the password." };
  try {
    const rows = await query(`INSERT INTO admin_users (id, email, name, password_hash, role) SELECT $1,$2,$3,$4,'admin' WHERE NOT EXISTS (SELECT 1 FROM admin_users WHERE LOWER(email) = $2) RETURNING id`, [randomUUID(), email, name, await hashPassword(password)]);
    if (!rows.length) return { error: "That email already has an account." };
    await log("PERSON", "account", email, `Added ${name}`, me.email);
    revalidatePath("/admin/people");
    return { ok: `${name} can sign in now. Ask them to change the password under Password.` };
  } catch (e) { return problem(e); }
}

export async function removePerson(form: FormData) {
  const me = await admin();
  const id = String(form.get("id"));
  if (id === me.id) return; // nobody can lock themselves out here
  const rows = await query<{ name: string }>(`DELETE FROM admin_users WHERE id = $1 RETURNING name`, [id]);
  if (rows.length) await log("PERSON", "account", id, `Removed ${rows[0].name}`, me.email);
  revalidatePath("/admin/people");
}

export async function dropDraft(key: string): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key)) return { error: "Unknown page." };
  try {
    await discardDraft(key);
    await log("DISCARD_DRAFT", "content", key, `Discarded the draft of ${schema[key].title}`, me.email);
    revalidatePath("/admin", "layout");
    return { ok: "Draft discarded." };
  } catch (e) { return problem(e); }
}

export async function restore(key: string, id: string): Promise<Result> {
  const me = await admin();
  if (!isDocKey(key) || !/^\d+$/.test(id)) return { error: "Unknown version." };
  try {
    if (!(await restoreRevision(key, id, me.email))) return { error: "That version no longer exists." };
    await log("RESTORE", "content", key, `Restored an earlier version of ${schema[key].title} as a draft`, me.email);
    revalidatePath("/admin", "layout");
    return { ok: "Restored as a draft. Publish it to put it on the site." };
  } catch (e) { return problem(e); }
}

const MAX_PHOTO = 3 * 1024 * 1024;

export async function uploadPhoto(form: FormData): Promise<Result & { src?: string }> {
  const me = await admin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a photo first." };
  if (file.size > MAX_PHOTO) return { error: "That photo is still over 3 MB after resizing. Try a smaller one." };
  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const mime = imageKind(bytes); // decided by the file's contents, not its name
    if (!mime) return { error: "Use a JPEG, PNG or WebP photo." };
    await ensureSchema();
    const id = randomUUID();
    const size = (k: string) => { const n = Number(form.get(k)); return Number.isInteger(n) && n > 0 && n < 20000 ? n : null; };
    const filename = file.name.replace(/[^\w. -]/g, "_").slice(-100);
    await query(`INSERT INTO cms_media (id, filename, mime, width, height, size, bytes, uploaded_by) VALUES ($1,$2,$3,$4,$5,$6,decode($7,'base64'),$8)`,
      [id, filename, mime, size("width"), size("height"), bytes.length, bytes.toString("base64"), me.email]);
    await log("UPLOAD", "photo", id, `Uploaded ${filename}`, me.email);
    revalidatePath("/admin/photos");
    return { ok: "Uploaded.", src: `/media/${id}` };
  } catch (e) { return problem(e); }
}

export async function deletePhoto(id: string): Promise<Result> {
  const me = await admin();
  if (!/^[\w-]{36}$/.test(id)) return { error: "Unknown photo." };
  try {
    const used = await queryOne(`SELECT key FROM cms_documents WHERE strpos(CONCAT(draft::text, published::text), $1) > 0 LIMIT 1`, [`/media/${id}`]);
    if (used) return { error: "This photo is used on the site or in a draft. Replace it there first." };
    await query(`DELETE FROM cms_media WHERE id = $1`, [id]);
    await log("DELETE", "photo", id, "Deleted a photo", me.email);
    revalidatePath("/admin/photos");
    return { ok: "Photo deleted." };
  } catch (e) { return problem(e); }
}

export async function markMessage(form: FormData) {
  await admin();
  await query(`UPDATE cms_messages SET is_read = $1 WHERE id = $2::int`, [form.get("read") === "true", String(form.get("id"))]);
  revalidatePath("/admin", "layout");
}

export async function deleteMessage(form: FormData) {
  const me = await admin();
  await query(`DELETE FROM cms_messages WHERE id = $1::int`, [String(form.get("id"))]);
  await log("DELETE", "message", String(form.get("id")), "Deleted a message", me.email);
  revalidatePath("/admin", "layout");
}
