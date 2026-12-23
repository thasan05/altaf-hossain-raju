import type { Metadata } from "next";
import { Site } from "@/components/Site";
import { getPublishedForVisitors } from "@/lib/cms/store";
import { toView } from "@/lib/site-data";

export const revalidate = 3600; // publishing refreshes it at once

export async function generateMetadata(): Promise<Metadata> {
  const { seo, profile } = await getPublishedForVisitors();
  return {
    title: seo.title, description: seo.description, keywords: seo.keywords, metadataBase: new URL(seo.url), alternates: { canonical: "/" },
    openGraph: { title: seo.title, description: seo.description, url: "/", siteName: profile.displayName, type: "website", images: [{ url: seo.image, alt: profile.fullName }] },
    twitter: { card: "summary_large_image", title: seo.title, description: seo.description, images: [seo.image] },
  };
}

export default async function Home() {
  return <Site data={toView(await getPublishedForVisitors())} />;
}
