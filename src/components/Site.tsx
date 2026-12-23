import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ImpactSection from "@/components/ImpactSection";
import AboutSection from "@/components/AboutSection";
import CareerTimeline from "@/components/CareerTimeline";
import VenturesSection from "@/components/VenturesSection";
import ExpertiseSection from "@/components/ExpertiseSection";
import SpeakingSection from "@/components/SpeakingSection";
import CredentialsSection from "@/components/CredentialsSection";
import MediaSection from "@/components/MediaSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import MobileBottomBar from "@/components/MobileBottomBar";
import JsonLd from "@/components/JsonLd";
import type { LivePortfolioData } from "@/lib/site-data";

/** Lists behind each section. A section with nothing to show is left out. */
const needs = (d: LivePortfolioData): Record<string, unknown[]> => ({
  impact: d.metrics, career: d.careerJourney, ventures: d.ventures, expertise: d.areasOfExpertise, speaking: d.speakingEngagements,
  credentials: [...d.credentials, ...d.awards], media: d.mediaCoverage, testimonials: d.testimonials,
});

export function Site({ data }: { data: LivePortfolioData }) {
  const lists = needs(data);
  const sectionsToRender = data.sections.filter((s) => s.isVisible && (lists[s.id]?.length ?? 1) > 0);

  return (
    <>
      <JsonLd profile={data.profile} />
      <Navbar sections={sectionsToRender} profile={data.profile} />
      <main className="flex flex-col min-h-screen w-full max-w-full overflow-x-clip pb-16 lg:pb-0">
        {sectionsToRender.map((section) => {
          const config = {
            customTitle: section.customTitle,
            customSubtitle: section.customSubtitle,
          };

          switch (section.id) {
            case "hero":
              return <HeroSection key="hero" profile={data.profile} sectionConfig={config} />;
            case "impact":
              return <ImpactSection key="impact" metrics={data.metrics} communitySite={data.profile.contact.lcbWebsite} sectionConfig={config} />;
            case "about":
              return (
                <AboutSection
                  key="about"
                  profile={data.profile}
                  leadershipRoles={data.leadershipRoles}
                  sectionConfig={config}
                />
              );
            case "career":
              return <CareerTimeline key="career" careerJourney={data.careerJourney} sectionConfig={config} />;
            case "ventures":
              return <VenturesSection key="ventures" ventures={data.ventures} sectionConfig={config} />;
            case "expertise":
              return <ExpertiseSection key="expertise" areasOfExpertise={data.areasOfExpertise} sectionConfig={config} />;
            case "speaking":
              return <SpeakingSection key="speaking" speakingEngagements={data.speakingEngagements} sectionConfig={config} />;
            case "credentials":
              return (
                <CredentialsSection
                  key="credentials"
                  credentials={data.credentials}
                  awards={data.awards}
                  sectionConfig={config}
                />
              );
            case "media":
              return <MediaSection key="media" mediaCoverage={data.mediaCoverage} sectionConfig={config} />;
            case "testimonials":
              return <TestimonialsSection key="testimonials" testimonials={data.testimonials} sectionConfig={config} />;
            case "contact":
              return <ContactSection key="contact" profile={data.profile} sectionConfig={config} />;
            default:
              return null;
          }
        })}
      </main>
      <Footer profile={data.profile} />
      <MobileBottomBar profile={data.profile} />
    </>
  );
}
