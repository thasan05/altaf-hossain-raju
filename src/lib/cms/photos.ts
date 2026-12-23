import { query } from "@/lib/db/client";
import { ensureSchema } from "@/lib/db/schema";

/** Pictures shipped with the site. Uploaded ones are listed from the database. */
const files = ["/images/altaf-portrait-corporate.webp", "/images/altaf-portrait-lcb.webp", "/images/lcb-auditorium-speech.webp", "/images/lcb-campus-leads-summit.webp", "/images/lcb-campus-workshop.webp", "/images/lcb-executive-panel.webp", "/images/lcb-jnu-finance-session.webp", "/images/lcb-leadership-forum.webp", "/images/lcb-training-masterclass.webp", "/logos/bitm-logo.png", "/logos/bmsf-logo.png", "/logos/iba-du-logo.png", "/logos/marico-logo.png", "/logos/nestle-logo.png", "/logos/robi-logo.png", "/logos/wit-foundation-logo.png"];
export const builtIn = files.map((src) => ({ src, name: src.split("/").pop()!.replace(/\.\w+$/, "").replaceAll("-", " ") }));

export interface Upload { id: string; filename: string; size: number; width: number | null; height: number | null; uploaded_at: string }

export async function getUploads(): Promise<Upload[]> {
  await ensureSchema();
  return query<Upload>(`SELECT id, filename, size, width, height, uploaded_at::text FROM cms_media ORDER BY uploaded_at DESC LIMIT 200`);
}
