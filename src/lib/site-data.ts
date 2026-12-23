import type { SiteDocs } from "../content/types.ts";

/** What the page components receive. */
export interface LivePortfolioData {
  profile: {
    fullName: string;
    displayName: string;
    shortName: string;
    initials: string;
    honorificSuffix?: string;
    tags?: string[];
    proof?: { title: string; detail: string }[];
    heroHeadline: string;
    heroSubheadline: string;
    heroNarrativeBio?: string;
    executiveBio: string[];
    philosophy: string;
    contact: {
      email: string;
      phone: string;
      secondaryPhone?: string;
      address: string;
      origin: string;
      linkedin: string;
      lcbWebsite: string;
      whatsappNumber?: string;
      references?: { name: string; position: string }[];
    };
    images: {
      portraitMain: string;
      portraitCorporate: string;
      [key: string]: string;
    };
  };
  metrics: Array<{
    id: string;
    key?: string;
    value: string;
    numberValue: number;
    suffix: string;
    label: string;
    description: string;
    verificationSource: string;
    category: string;
    isPrimary?: boolean;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  careerJourney: Array<{
    id: string;
    slug?: string;
    company: string;
    role: string;
    period: string;
    location: string;
    cluster?: string;
    type: "current" | "previous";
    companyFilter?: string;
    logo: string;
    keyResponsibilities: string[];
    achievements: string[];
    industryContext: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  ventures: Array<{
    id: string;
    slug?: string;
    name: string;
    acronym?: string;
    tagline: string;
    founded: string;
    role: string;
    status: "Active" | "Established";
    website?: string;
    description: string;
    detailedStory: string;
    impactMetrics: { label: string; value: string }[];
    featuredImage: string;
    highlights: string[];
    ctaLabel?: string;
    ctaUrl?: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  areasOfExpertise: Array<{
    id?: string;
    title: string;
    tier?: string;
    description: string;
    competencies: string[];
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  speakingEngagements: Array<{
    id: string;
    slug?: string;
    title: string;
    organizer: string;
    type: "Keynote" | "Masterclass" | "Summit" | "Panel Discussion" | "Workshop";
    institution: string;
    date?: string;
    participants?: string;
    description: string;
    image: string;
    keyTopics: string[];
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  credentials: Array<{
    id: string;
    slug?: string;
    title: string;
    institution: string;
    periodOrYear: string;
    status: "Completed" | "Pursuing (Expected 2026)" | "Certified";
    field: string;
    logo?: string;
    details: string;
    verificationNote: string;
    isPremier?: boolean;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  awards: Array<{
    id?: string;
    title: string;
    organization: string;
    year: string;
    description: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  leadershipRoles: Array<{
    id?: string;
    role: string;
    organization: string;
    period: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  mediaCoverage: Array<{
    id: string;
    slug?: string;
    title: string;
    outlet: string;
    date: string;
    category: "National Print Media" | "Digital Feature" | "Community Story";
    summary: string;
    linkText: string;
    url: string;
    highlightQuote?: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  testimonials: Array<{
    id: string;
    name: string;
    role: string;
    organization: string;
    quote: string;
    context: string;
    sortOrder?: number;
    isPublished?: boolean;
  }>;
  sections: Array<{
    id: string;
    label: string;
    isVisible: boolean;
    sortOrder: number;
    customTitle?: string | null;
    customSubtitle?: string | null;
  }>;
  customization: {
    siteTitle: string;
    metaDescription: string;
    keywords: string[];
    ogImageUrl: string;
    canonicalUrl: string;
    accentColor: string;
    backgroundColor: string;
    surfaceColor: string;
  };
}

const list = <T extends { show: boolean }, R>(items: T[], name: string, map: (item: T, id: string) => R): R[] =>
  items.map((item, i) => ({ item, id: `${name}-${i + 1}` })).filter(({ item }) => item.show).map(({ item, id }) => map(item, id));

/** Turns the edited documents into what the page shows. Hidden entries never leave the server. */
export function toView(d: SiteDocs): LivePortfolioData {
  const p = d.profile, c = d.contact;
  return {
    profile: {
      fullName: p.fullName, displayName: p.displayName, shortName: p.shortName, initials: p.initials, honorificSuffix: p.credential, tags: p.tags, proof: p.proof,
      heroHeadline: "", heroSubheadline: p.summary, heroNarrativeBio: p.intro, executiveBio: p.bio, philosophy: p.quote,
      contact: { email: c.email, phone: c.phone, whatsappNumber: c.whatsapp, address: c.address, origin: c.origin, linkedin: c.linkedin, lcbWebsite: c.communitySite, references: c.references },
      images: { portraitMain: p.portrait, portraitCorporate: p.secondPortrait },
    },
    metrics: list(d.metrics.items, "metric", (m, id) => ({ id, value: m.value, numberValue: 0, suffix: "", label: m.label, description: m.description, verificationSource: m.source, category: m.category })),
    careerJourney: list(d.career.items, "job", (r, id) => ({ id, company: r.company, role: r.role, period: r.period, location: r.location, type: r.current ? "current" as const : "previous" as const, logo: r.logo, keyResponsibilities: r.responsibilities, achievements: r.achievements, industryContext: r.context })),
    ventures: list(d.ventures.items, "venture", (v, id) => ({ id, name: v.name, acronym: v.acronym || undefined, tagline: v.tagline, founded: v.founded, role: v.role, status: v.status as "Active" | "Established", description: v.description, detailedStory: v.story, impactMetrics: v.numbers, featuredImage: v.photo, highlights: v.highlights, ctaLabel: v.linkLabel || undefined, ctaUrl: v.link || undefined })),
    areasOfExpertise: list(d.expertise.items, "area", (a, id) => ({ id, title: a.title, description: a.description, competencies: a.skills })),
    speakingEngagements: list(d.speaking.items, "event", (e, id) => ({ id, title: e.title, organizer: e.organizer, type: e.type as LivePortfolioData["speakingEngagements"][number]["type"], institution: e.institution, participants: e.participants || undefined, description: e.description, image: e.photo, keyTopics: e.topics })),
    credentials: list(d.credentials.items, "qualification", (q, id) => ({ id, title: q.title, institution: q.institution, periodOrYear: q.years, status: q.status as LivePortfolioData["credentials"][number]["status"], field: q.field, logo: q.logo || undefined, details: q.details, verificationNote: q.note, isPremier: q.main })),
    awards: list(d.awards.items, "award", (a, id) => ({ id, title: a.title, organization: a.organization, year: a.year, description: a.description })),
    leadershipRoles: list(d.leadership.items, "role", (r, id) => ({ id, role: r.role, organization: r.organization, period: r.period })),
    mediaCoverage: list(d.press.items, "article", (m, id) => ({ id, title: m.title, outlet: m.outlet, date: m.date, category: m.category as LivePortfolioData["mediaCoverage"][number]["category"], summary: m.summary, linkText: m.linkLabel, url: m.link, highlightQuote: m.quote || undefined })),
    testimonials: list(d.testimonials.items, "testimonial", (t, id) => ({ id, name: t.name, role: t.role, organization: t.organization, quote: t.quote, context: t.context })),
    sections: d.layout.sections.map((s, i) => ({ id: s.key, label: s.label, isVisible: s.visible, sortOrder: i, customTitle: s.title || null, customSubtitle: s.subtitle || null })),
    customization: { siteTitle: d.seo.title, metaDescription: d.seo.description, keywords: d.seo.keywords, ogImageUrl: d.seo.image, canonicalUrl: d.seo.url, accentColor: "", backgroundColor: "", surfaceColor: "" },
  };
}
