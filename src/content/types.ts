/** What the admin panel edits. Each key is one screen, saved and published on its own. */
export interface SiteDocs {
  profile: {
    fullName: string; displayName: string; shortName: string; initials: string; credential: string;
    summary: string; intro: string; tags: string[]; proof: { title: string; detail: string }[];
    portrait: string; secondPortrait: string; bio: string[]; quote: string;
  };
  contact: {
    email: string; phone: string; whatsapp: string; address: string; origin: string; linkedin: string; communitySite: string;
    references: { name: string; position: string }[];
  };
  metrics: { items: { value: string; label: string; description: string; category: string; source: string; show: boolean }[] };
  career: { items: { role: string; company: string; period: string; location: string; current: boolean; logo: string; context: string; responsibilities: string[]; achievements: string[]; show: boolean }[] };
  ventures: {
    items: {
      name: string; acronym: string; tagline: string; founded: string; role: string; status: string; description: string; story: string;
      numbers: { value: string; label: string }[]; highlights: string[]; photo: string; linkLabel: string; link: string; show: boolean;
    }[];
  };
  expertise: { items: { title: string; description: string; skills: string[]; show: boolean }[] };
  speaking: { items: { title: string; type: string; institution: string; organizer: string; participants: string; description: string; topics: string[]; photo: string; show: boolean }[] };
  credentials: { items: { title: string; institution: string; field: string; years: string; status: string; details: string; note: string; logo: string; main: boolean; show: boolean }[] };
  awards: { items: { title: string; organization: string; year: string; description: string; show: boolean }[] };
  leadership: { items: { role: string; organization: string; period: string; show: boolean }[] };
  press: { items: { title: string; outlet: string; date: string; category: string; summary: string; quote: string; linkLabel: string; link: string; show: boolean }[] };
  testimonials: { items: { name: string; role: string; organization: string; quote: string; context: string; show: boolean }[] };
  seo: { title: string; description: string; keywords: string[]; image: string; url: string };
  layout: { sections: { key: string; label: string; title: string; subtitle: string; visible: boolean }[] };
}
export type DocKey = keyof SiteDocs;
