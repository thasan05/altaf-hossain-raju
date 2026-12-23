import type { DocKey } from "./types.ts";

/**
 * One description of every editable field. The admin form is drawn from it and
 * every save is checked against it, so a field can't exist in one place only.
 */
export type Field =
  | { type: "text" | "long" | "link" | "site" | "image" | "email"; label: string; help?: string; max?: number; required?: boolean }
  | { type: "number"; label: string; min: number; max: number; help?: string }
  | { type: "toggle"; label: string; help?: string }
  | { type: "choice"; label: string; options: { value: string; label: string }[]; help?: string }
  | { type: "fixed"; label: string; options: { value: string; label: string }[] }
  | { type: "strings"; label: string; itemLabel: string; long?: boolean; max?: number; limit?: number }
  | { type: "list"; label: string; itemLabel: string; titleField: string; fields: Record<string, Field>; limit?: number; locked?: boolean };

export interface DocSchema { title: string; group: string; help: string; fields: Record<string, Field> }

const text = (label: string, max = 160, required = true, help?: string): Field => ({ type: "text", label, max, required, help });
const long = (label: string, max = 600, required = true, help?: string): Field => ({ type: "long", label, max, required, help });
const link = (label: string, required = true): Field => ({ type: "link", label, required, help: "A web address, an email link, or a section such as #contact." });
const image = (label: string): Field => ({ type: "image", label, required: true });
const show: Field = { type: "toggle", label: "Show on the site" };
const items = (itemLabel: string, titleField: string, fields: Record<string, Field>, limit = 40): Record<string, Field> =>
  ({ items: { type: "list", label: "Entries, in the order they appear", itemLabel, titleField, limit, fields: { ...fields, show } } });
const strings = (label: string, itemLabel: string, max: number, limit: number, isLong = false): Field => ({ type: "strings", label, itemLabel, max, limit, long: isLong });
const choice = (label: string, ...options: string[]): Field => ({ type: "choice", label, options: options.map((o) => ({ value: o, label: o })) });

export const SECTION_NAMES: Record<string, string> = {
  hero: "Opening screen", impact: "Numbers", about: "About", career: "Career", ventures: "Ventures", expertise: "Expertise",
  speaking: "Speaking", credentials: "Qualifications and awards", media: "Press", testimonials: "Testimonials", contact: "Contact",
};

export const schema: Record<DocKey, DocSchema> = {
  profile: {
    title: "Profile", group: "About him", help: "The opening screen, the About section and the name used across the site. The large headline is under Sections and headings.",
    fields: {
      fullName: text("Full name", 80), displayName: text("Name in the menu and titles", 80), shortName: text("Name for search engines", 80), initials: text("Initials", 5), credential: text("Credential after the name", 20, false),
      tags: strings("Line under the headline", "part", 60, 6), intro: long("Introduction", 700), summary: long("Caption beside the portrait", 500),
      proof: { type: "list", label: "Four facts under the introduction", itemLabel: "fact", titleField: "title", limit: 4, fields: { title: text("Fact", 60), detail: text("Detail", 80) } },
      portrait: image("Portrait, opening screen"), secondPortrait: image("Portrait, About section"),
      bio: strings("Biography", "paragraph", 1200, 8, true), quote: long("Quote", 500),
    },
  },
  contact: {
    title: "Contact details", group: "About him", help: "Shown in the Contact section, the menu and the footer. Messages from the form arrive under Messages.",
    fields: {
      email: { type: "email", label: "Public email", required: true }, phone: text("Phone", 30), whatsapp: text("WhatsApp number", 30, true, "With the country code, for example +8801XXXXXXXXX."),
      address: text("Address", 160), origin: text("Origin", 120, false), linkedin: link("LinkedIn address"), communitySite: link("LCB website"),
      references: { type: "list", label: "References", itemLabel: "reference", titleField: "name", limit: 6, fields: { name: text("Name", 80), position: text("Position and company", 160) } },
    },
  },
  metrics: { title: "Numbers", group: "Work", help: "The first two are shown large. Add only figures he can back up.", fields: items("number", "label", { value: text("Number", 20, true, "For example 24,000+"), label: text("What it counts", 120), description: long("Explanation", 400), category: text("Category", 60), source: text("Where it comes from", 160) }) },
  career: {
    title: "Career", group: "Work", help: "Newest job first.",
    fields: items("job", "role", { role: text("Job title"), company: text("Company", 120), period: text("Dates", 60), location: text("Location", 120), current: { type: "toggle", label: "He works here now" }, logo: image("Company logo"), context: text("Industry", 200, false), responsibilities: strings("Responsibilities", "responsibility", 500, 12, true), achievements: strings("Achievements", "achievement", 500, 12, true) }),
  },
  ventures: {
    title: "Ventures", group: "Work", help: "Organisations he founded or leads.",
    fields: items("venture", "name", {
      name: text("Name", 120), acronym: text("Short name", 20, false), tagline: text("Tagline", 240), founded: text("Founded", 40), role: text("His role", 120), status: choice("Status", "Active", "Established"),
      description: long("Description", 900), story: long("Longer story", 1600, false), numbers: { type: "list", label: "Numbers", itemLabel: "number", titleField: "label", limit: 6, fields: { value: text("Number", 30), label: text("What it counts", 80) } },
      highlights: strings("Highlights", "highlight", 300, 10), photo: image("Photo"), linkLabel: text("Button text", 60, false), link: link("Button goes to", false),
    }, 10),
  },
  expertise: { title: "Expertise", group: "Work", help: "The first one is shown large.", fields: items("area", "title", { title: text("Title", 120), description: long("Description", 700), skills: strings("Skills", "skill", 100, 14) }, 12) },
  speaking: {
    title: "Speaking", group: "Public life", help: "Talks, workshops and events.",
    fields: items("event", "title", { title: text("Title", 200), type: choice("Type", "Keynote", "Masterclass", "Summit", "Panel Discussion", "Workshop"), institution: text("Place", 160), organizer: text("Organiser", 160), participants: text("Audience", 80, false), description: long("Description", 800), topics: strings("Topics", "topic", 80, 10), photo: image("Photo") }),
  },
  press: {
    title: "Press", group: "Public life", help: "Published coverage. Link to the original so readers can check it.",
    fields: items("article", "title", { title: text("Headline", 240), outlet: text("Publication", 120), date: text("Date", 60), category: choice("Type", "National Print Media", "Digital Feature", "Community Story"), summary: long("Summary", 800), quote: long("Quote", 400, false), linkLabel: text("Link text", 60), link: link("Link") }),
  },
  testimonials: { title: "Testimonials", group: "Public life", help: "Use people's own words, with their permission.", fields: items("testimonial", "name", { name: text("Name", 120), role: text("Role", 120), organization: text("Organisation", 160), quote: long("What they said", 1200), context: text("How they know him", 160, false) }) },
  credentials: {
    title: "Degrees and certificates", group: "Qualifications", help: "Main ones are shown large, the rest in a smaller list.",
    fields: items("qualification", "title", { title: text("Title", 200), institution: text("Awarded by", 200), field: text("Field", 160), years: text("Year or years", 60), status: choice("Status", "Completed", "Pursuing (Expected 2026)", "Certified", "In progress"), details: long("Details", 700, false), note: text("How to verify it", 200, false), logo: { type: "image", label: "Logo", required: false }, main: { type: "toggle", label: "Show large" } }),
  },
  awards: { title: "Awards", group: "Qualifications", help: "Company and national awards.", fields: items("award", "title", { title: text("Title", 200), organization: text("Given by", 160), year: text("Year", 40), description: long("Description", 600) }) },
  leadership: { title: "Memberships and roles", group: "Qualifications", help: "Listed beside the biography.", fields: items("role", "role", { role: text("Role", 160), organization: text("Organisation", 160), period: text("Dates", 60) }) },
  layout: {
    title: "Sections and headings", group: "Settings", help: "Reorder or hide sections, and change their headings. Leave a heading empty to use the standard one.",
    fields: {
      sections: {
        type: "list", label: "Sections, top to bottom", itemLabel: "section", titleField: "key", locked: true,
        fields: { key: { type: "fixed", label: "Section", options: Object.entries(SECTION_NAMES).map(([value, label]) => ({ value, label })) }, label: text("Name in the menu", 60), title: long("Heading", 200, false), subtitle: long("Text beside the heading", 500, false), visible: { type: "toggle", label: "Show on the site" } },
      },
    },
  },
  seo: {
    title: "Search and sharing", group: "Settings", help: "What Google and social media show.",
    fields: { title: text("Page title", 120), description: long("Description", 320), keywords: strings("Keywords", "keyword", 80, 30), image: image("Sharing image"), url: { type: "site", label: "Website address", required: true, help: "The full address, for example https://example.com." } },
  },
};

export const docKeys = Object.keys(schema) as DocKey[];
export const isDocKey = (value: string): value is DocKey => Object.hasOwn(schema, value);

export class ContentError extends Error {}

const LINK = /^(https:\/\/[^\s"'<>]+|mailto:[^\s"'<>]+|#[\w-]+|\/(?!\/)[^\s"'<>]*)$/;
const IMAGE = /^\/((images|logos)\/[\w.-]+|media\/[\w-]+)$/;
/** The address of a whole website, tidied up, or null. Page addresses and sharing links are built on it, so it has to be complete. */
export function webOrigin(value: string): string | null {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url?.protocol === "https:" && url.hostname.includes(".") ? url.origin : null;
}

const EMAIL = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

function cleanField(field: Field, value: unknown, path: string): unknown {
  const fail = (why: string): never => { throw new ContentError(`${path}: ${why}`); };
  switch (field.type) {
    case "number": {
      const n = Number(value);
      if (!Number.isInteger(n) || n < field.min || n > field.max) fail(`use a whole number from ${field.min} to ${field.max}.`);
      return n;
    }
    case "toggle": return value === true;
    case "choice":
    case "fixed":
      if (!field.options.some((o) => o.value === value)) fail("pick one of the options.");
      return value;
    case "strings": {
      if (!Array.isArray(value)) return fail("expected a list.");
      const out = value.map((v) => String(v ?? "").trim()).filter(Boolean);
      if (out.length > (field.limit ?? 50)) fail(`keep it to ${field.limit} entries.`);
      out.forEach((v, i) => { if (v.length > (field.max ?? 300)) fail(`${field.itemLabel} ${i + 1} is over ${field.max} characters.`); });
      return out;
    }
    case "list": {
      if (!Array.isArray(value)) return fail("expected a list.");
      if (value.length > (field.limit ?? 50)) fail(`keep it to ${field.limit} entries.`);
      return value.map((item, i) => cleanFields(field.fields, item, `${path}, ${field.itemLabel} ${i + 1}`));
    }
    default: {
      const s = typeof value === "string" ? value.trim() : "";
      if (!s) { if (field.required) fail("this can't be empty."); return ""; }
      if (s.length > (field.max ?? 400)) fail(`keep it under ${field.max ?? 400} characters.`);
      if (field.type === "link" && !LINK.test(s)) fail("start links with https://, mailto:, / or #.");
      if (field.type === "site") return webOrigin(s) ?? fail("enter the full address, for example https://example.com.");
      if (field.type === "image" && !IMAGE.test(s)) fail("choose a photo from the library.");
      if (field.type === "email" && !EMAIL.test(s)) fail("that doesn't look like an email address.");
      return s;
    }
  }
}

function cleanFields(fields: Record<string, Field>, value: unknown, path: string): Record<string, unknown> {
  const source = value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(Object.entries(fields).map(([k, f]) => [k, cleanField(f, source[k], path ? `${path}, ${f.label}` : f.label)]));
}

/** Returns only known, checked fields. Throws ContentError with a readable reason. */
export function cleanDoc(key: DocKey, value: unknown): Record<string, unknown> {
  const doc = cleanFields(schema[key].fields, value, "");
  if (key === "layout") {
    const keys = (doc.sections as { key: string }[]).map((s) => s.key);
    if (new Set(keys).size !== keys.length || keys.length !== Object.keys(SECTION_NAMES).length) throw new ContentError("Every section must appear exactly once.");
  }
  return doc;
}

/** A blank item for "Add" buttons in the editor. */
export function blank(fields: Record<string, Field>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(fields).map(([k, f]) => [k,
    f.type === "number" ? Math.max(f.min, 1) - (f.min === 0 ? 1 : 0) : f.type === "toggle" ? k === "show" : f.type === "strings" || f.type === "list" ? [] : f.type === "choice" || f.type === "fixed" ? f.options[0].value : ""]));
}
