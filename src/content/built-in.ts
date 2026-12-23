import { PORTFOLIO_DATA } from "../data/portfolioData.ts";
import type { LivePortfolioData } from "../lib/site-data.ts";
import { fromLegacy } from "./convert.ts";

const builtIn: LivePortfolioData = {
  profile: {
    ...PORTFOLIO_DATA.profile,
    honorificSuffix: "PMP®",
    contact: {
      ...PORTFOLIO_DATA.profile.contact,
      whatsappNumber: "+8801833183724",
    },
  },
  metrics: PORTFOLIO_DATA.metrics,
  careerJourney: PORTFOLIO_DATA.careerJourney,
  ventures: PORTFOLIO_DATA.ventures,
  areasOfExpertise: PORTFOLIO_DATA.areasOfExpertise,
  speakingEngagements: PORTFOLIO_DATA.speakingEngagements,
  credentials: PORTFOLIO_DATA.credentials,
  awards: PORTFOLIO_DATA.awards,
  leadershipRoles: PORTFOLIO_DATA.leadershipRoles,
  mediaCoverage: PORTFOLIO_DATA.mediaCoverage,
  testimonials: PORTFOLIO_DATA.testimonials,
  sections: [
    { id: "hero", label: "Hero & Executive Overview", isVisible: true, sortOrder: 1 },
    { id: "impact", label: "Verified Scale & Milestones", isVisible: true, sortOrder: 2 },
    { id: "about", label: "Executive Biography & Pillars", isVisible: true, sortOrder: 3 },
    { id: "career", label: "Career Journey & Trajectory", isVisible: true, sortOrder: 4 },
    { id: "ventures", label: "Strategic Ventures & Ecosystems", isVisible: true, sortOrder: 5 },
    { id: "expertise", label: "Strategic Competencies & Domains", isVisible: true, sortOrder: 6 },
    { id: "speaking", label: "Keynotes & Masterclasses", isVisible: true, sortOrder: 7 },
    { id: "credentials", label: "Academic Degrees & Accreditations", isVisible: true, sortOrder: 8 },
    { id: "media", label: "Public Record & Press Archive", isVisible: true, sortOrder: 9 },
    { id: "testimonials", label: "Community Testimonials", isVisible: true, sortOrder: 10 },
    { id: "contact", label: "Direct Dialogue & Inquiries", isVisible: true, sortOrder: 11 },
  ],
  customization: {
    siteTitle: "Altaf Hossain Raju, PMP® | Corporate Leader, Entrepreneur & Mentor",
    metaDescription: "Official portfolio of Altaf Hossain Raju, PMP® — Area Manager at Marico Bangladesh, Founder of LinkedIn Community Bangladesh (LCB), and executive mentor.",
    keywords: [
      "Altaf Hossain Raju",
      "Altaf Hossain Raju PMP",
      "LinkedIn Community Bangladesh",
      "Marico Bangladesh Limited",
      "Robi Axiata",
      "Nestle Bangladesh",
    ],
    ogImageUrl: "/images/altaf-portrait-lcb.jpg",
    canonicalUrl: "https://altafhossainraju.com",
    accentColor: "#D4AF37",
    backgroundColor: "#070A11",
    surfaceColor: "#0C111C",
  },
};

/** What the site shows when there is no database. */
export const defaults = fromLegacy(builtIn);
