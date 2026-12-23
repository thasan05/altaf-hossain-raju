import type { Metadata } from "next";
import { Site } from "@/components/Site";
import { requireAdminSession } from "@/lib/auth/session";
import { getDrafts } from "@/lib/cms/store";
import { toView } from "@/lib/site-data";

export const metadata: Metadata = { title: "Preview", robots: { index: false } };

export default async function Preview() {
  await requireAdminSession();
  return <><p className="fixed bottom-3 left-3 z-[60] bg-[#D4AF37] px-3 py-1.5 text-xs font-semibold text-[#070A11]">Preview with drafts. Visitors don&apos;t see this.</p><Site data={toView(await getDrafts())} /></>;
}
