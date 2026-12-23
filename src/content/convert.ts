import type { LivePortfolioData } from "../lib/site-data.ts";
import { SECTION_NAMES, webOrigin } from "./schema.ts";
import type { SiteDocs } from "./types.ts";

const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
const strs = (v: unknown) => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const shown = (v: { isPublished?: boolean }) => v.isPublished !== false;

/** Facts that used to be written into the page itself. */
const TAGS = ["Area Manager, Marico", "Founder, LCB (24k+ Members)", "PMP® Credential", "IBA DU EMBA"];
const PROOF = [
  { title: "2x Global CEO Award", detail: "Marico Bangladesh Limited" }, { title: "24,000+ Professionals", detail: "Founder, LinkedIn Community BD" },
  { title: "PMP® Certified", detail: "PMI Global Credential" }, { title: "IBA DU Executive MBA", detail: "Marketing Strategy Specialization" },
];
const REFERENCES = [
  { name: "Taifur Ferdous", position: "Head of NGM Sales & Trade Marketing, Marico Bangladesh Limited" },
  { name: "Shovan Chakraborty", position: "Cluster Market Director, Robi Axiata PLC" },
];

/** Content from the earlier panel's tables (or the built-in file), in the shape the new panel edits. */
export function fromLegacy(d: LivePortfolioData): SiteDocs {
  const p = d.profile;
  const known = new Map(d.sections.map((s) => [s.id, s]));
  const order = [...d.sections].sort((a, b) => a.sortOrder - b.sortOrder).map((s) => s.id).filter((id) => id in SECTION_NAMES);
  return {
    profile: {
      fullName: str(p.fullName), displayName: str(p.displayName), shortName: str(p.shortName), initials: str(p.initials), credential: str(p.honorificSuffix),
      tags: TAGS, intro: str(p.heroNarrativeBio), summary: str(p.heroSubheadline), proof: PROOF,
      portrait: str(p.images.portraitMain), secondPortrait: str(p.images.portraitCorporate), bio: strs(p.executiveBio), quote: str(p.philosophy),
    },
    contact: {
      email: str(p.contact.email), phone: str(p.contact.phone), whatsapp: str(p.contact.phone) /* the site always linked WhatsApp to the phone number */, address: str(p.contact.address), origin: str(p.contact.origin),
      linkedin: str(p.contact.linkedin), communitySite: str(p.contact.lcbWebsite), references: REFERENCES,
    },
    metrics: { items: d.metrics.map((m) => ({ value: str(m.value), label: str(m.label), description: str(m.description), category: str(m.category), source: str(m.verificationSource), show: shown(m) })) },
    career: { items: d.careerJourney.map((c) => ({ role: str(c.role), company: str(c.company), period: str(c.period), location: str(c.location), current: c.type === "current", logo: str(c.logo), context: str(c.industryContext), responsibilities: strs(c.keyResponsibilities), achievements: strs(c.achievements), show: shown(c) })) },
    ventures: { items: d.ventures.map((v) => ({ name: str(v.name), acronym: str(v.acronym), tagline: str(v.tagline), founded: str(v.founded), role: str(v.role), status: v.status === "Established" ? "Established" : "Active", description: str(v.description), story: str(v.detailedStory), numbers: (v.impactMetrics ?? []).map((n) => ({ value: str(n.value), label: str(n.label) })), highlights: strs(v.highlights), photo: str(v.featuredImage), linkLabel: str(v.ctaLabel), link: str(v.ctaUrl), show: shown(v) })) },
    expertise: { items: d.areasOfExpertise.map((a) => ({ title: str(a.title), description: str(a.description), skills: strs(a.competencies), show: shown(a) })) },
    speaking: { items: d.speakingEngagements.map((e) => ({ title: str(e.title), type: str(e.type), institution: str(e.institution), organizer: str(e.organizer), participants: str(e.participants), description: str(e.description), topics: strs(e.keyTopics), photo: str(e.image), show: shown(e) })) },
    credentials: { items: d.credentials.map((c) => ({ title: str(c.title), institution: str(c.institution), field: str(c.field), years: str(c.periodOrYear), status: str(c.status), details: str(c.details), note: str(c.verificationNote), logo: str(c.logo), main: Boolean(c.isPremier || c.id === "pmp" || str(c.status).includes("Pursuing")), show: shown(c) })) },
    awards: { items: d.awards.map((a) => ({ title: str(a.title), organization: str(a.organization), year: str(a.year), description: str(a.description), show: shown(a) })) },
    leadership: { items: d.leadershipRoles.map((r) => ({ role: str(r.role), organization: str(r.organization), period: str(r.period), show: shown(r) })) },
    press: { items: d.mediaCoverage.map((m) => ({ title: str(m.title), outlet: str(m.outlet), date: str(m.date), category: str(m.category), summary: str(m.summary), quote: str(m.highlightQuote), linkLabel: str(m.linkText), link: str(m.url), show: shown(m) })) },
    testimonials: { items: d.testimonials.map((t) => ({ name: str(t.name), role: str(t.role), organization: str(t.organization), quote: str(t.quote), context: str(t.context), show: shown(t) })) },
    seo: { title: str(d.customization.siteTitle), description: str(d.customization.metaDescription), keywords: strs(d.customization.keywords), image: str(d.customization.ogImageUrl), url: webOrigin(str(d.customization.canonicalUrl)) ?? "https://altafhossainraju.com" },
    layout: {
      sections: [...order, ...Object.keys(SECTION_NAMES).filter((k) => !order.includes(k))].map((key) => {
        const s = known.get(key);
        return { key, label: str(s?.label) || SECTION_NAMES[key], title: str(s?.customTitle), subtitle: str(s?.customSubtitle), visible: s?.isVisible !== false };
      }),
    },
  };
}
