import { docKeys, schema, SECTION_NAMES } from "../../content/schema.ts";
import type { DocKey, SiteDocs } from "../../content/types.ts";

type Values = Record<string, unknown>;

/** `words` holds the rest of an entry's short text, so a job is found by its company as well. */
export interface Entry { href: string; title: string; hint: string; words?: string }

/** Every screen, and every named entry inside it, for the search box. */
export function searchEntries(content: SiteDocs): Entry[] {
  const out: Entry[] = [
    { href: "/admin", title: "Overview", hint: "Screen" }, { href: "/admin/messages", title: "Messages", hint: "Screen" },
    { href: "/admin/photos", title: "Photos", hint: "Screen" }, { href: "/admin/people", title: "Who can sign in", hint: "Screen" },
    { href: "/admin/backup", title: "Backup", hint: "Screen" }, { href: "/admin/activity", title: "Activity", hint: "Screen" }, { href: "/admin/account", title: "Password", hint: "Screen" },
  ];
  for (const key of docKeys) {
    out.push({ href: `/admin/edit/${key}`, title: schema[key].title, hint: schema[key].group });
    for (const [name, field] of Object.entries(schema[key].fields)) {
      if (field.type !== "list" || field.locked) continue;
      ((content[key] as unknown as Values)[name] as Values[]).forEach((item, i) => {
        const title = String(item[field.titleField] ?? "").trim();
        if (title) out.push({ href: `/admin/edit/${key}?open=${name}.${i}`, title, hint: schema[key].title, words: Object.values(item).filter((v) => typeof v === "string" && v.length < 160).join(" ") });
      });
    }
  }
  return out;
}

export interface Check { key: DocKey; text: string }

/** Things worth looking at, worked out from what visitors see now. */
export function siteChecks(site: SiteDocs, uploads: string[]): Check[] {
  const out: Check[] = [];
  if (site.seo.title.length > 60) out.push({ key: "seo", text: "The page title is long enough for Google to cut it off." });
  if (site.seo.description.length > 160) out.push({ key: "seo", text: "The description is long enough for Google to cut it off." });
  const hidden = site.layout.sections.filter((s) => !s.visible).map((s) => SECTION_NAMES[s.key]);
  if (hidden.length) out.push({ key: "layout", text: `Hidden from visitors: ${hidden.join(", ")}.` });
  for (const key of docKeys) {
    const doc = site[key] as { items?: { show: boolean }[] };
    if (!doc.items) continue;
    const off = doc.items.filter((i) => !i.show).length;
    if (doc.items.length === off) out.push({ key, text: "Nothing to show here, so the section is left out of the site." });
    else if (off) out.push({ key, text: `${off} ${off === 1 ? "entry is" : "entries are"} hidden.` });
  }
  for (const key of docKeys) {
    const missing = [...JSON.stringify(site[key]).matchAll(/"\/media\/([\w-]+)"/g)].filter((m) => !uploads.includes(m[1]));
    if (missing.length) out.push({ key, text: `${missing.length === 1 ? "A photo" : `${missing.length} photos`} used here no longer exist${missing.length === 1 ? "s" : ""}.` });
  }
  return out;
}
