"use server";

import { headers } from "next/headers";
import { clientIp } from "@/lib/auth/login-limit";
import { hasDatabase, query } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";

export interface MessageState { sent?: boolean; error?: string; values?: Record<string, string> }

const PER_HOUR = 5;

/** Saves a visitor's message. It only reports success once the row is stored. */
export async function sendMessage(_: MessageState, form: FormData): Promise<MessageState> {
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const values = { name: get("name", 120), email: get("email", 200), organization: get("organization", 160), subject: get("subject", 80) || "Website message", message: get("message", 4000) };
  if (get("website", 10)) return { sent: true }; // a bot filled the hidden field; store nothing
  if (!values.name) return { error: "Please add your name.", values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: "Please check your email address.", values };
  if (values.message.length < 10) return { error: "Please write a little more, so he knows what it is about.", values };
  const sorry = "Your message couldn't be saved. Please use the email or LinkedIn link instead.";
  if (!hasDatabase()) return { error: sorry, values };
  try {
    await ensureSchema();
    const [row] = await query<{ attempts: number }>(
      `INSERT INTO cms_message_limits (ip, attempts) VALUES ($1, 1)
       ON CONFLICT (ip) DO UPDATE SET
         attempts = CASE WHEN cms_message_limits.window_started_at < NOW() - INTERVAL '1 hour' THEN 1 ELSE cms_message_limits.attempts + 1 END,
         window_started_at = CASE WHEN cms_message_limits.window_started_at < NOW() - INTERVAL '1 hour' THEN NOW() ELSE cms_message_limits.window_started_at END
       RETURNING attempts`, [clientIp(await headers())]);
    if (Number(row.attempts) > PER_HOUR) return { error: "That's a lot of messages in one hour. Please try again later.", values };
    await query(`INSERT INTO cms_messages (name, email, organization, subject, message) VALUES ($1,$2,$3,$4,$5)`,
      [values.name, values.email, values.organization, values.subject, values.message]);
    await query(`DELETE FROM cms_message_limits WHERE window_started_at < NOW() - INTERVAL '1 day'`); // addresses aren't kept
    return { sent: true };
  } catch (e) {
    console.error("[contact]", (e as Error).message);
    return { error: sorry, values };
  }
}
