"use client";

import React, { useState } from "react";
import Image from "next/image";
import { PORTFOLIO_DATA } from "@/data/portfolioData";
import type { LivePortfolioData } from "@/lib/site-data";
import { ExternalLink, CheckCircle2, ShieldCheck } from "lucide-react";

interface VenturesSectionProps {
  ventures?: LivePortfolioData["ventures"];
  sectionConfig?: {
    customTitle?: string | null;
    customSubtitle?: string | null;
  };
}

export default function VenturesSection({ ventures: propVentures, sectionConfig }: VenturesSectionProps = {}) {
  const ventures = (propVentures || PORTFOLIO_DATA.ventures).filter(
    (v) => v.isPublished !== false
  );
  const [activeTab, setActiveTab] = useState<string>(ventures[0]?.id || "");

  const selectedVenture = ventures.find((v) => v.id === activeTab) || ventures[0];

  if (ventures.length === 0) return null;

  return (
    <section id="ventures" className="py-24 sm:py-32 lg:py-36 border-b border-white/[0.08] bg-[#070A11] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 pb-8 border-b border-white/[0.08] gap-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.12]">
              {sectionConfig?.customTitle || "Strategic Ventures & Community Ecosystems"}
            </h2>
          </div>
          <p className="text-slate-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            {sectionConfig?.customSubtitle ||
              "Pioneering nationwide youth capability platforms that transform campus talent into corporate leaders through structured mentorship and personal branding."}
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex overflow-x-auto no-scrollbar gap-3 mb-12 pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {ventures.map((venture) => (
            <button
              key={venture.id}
              type="button"
              onClick={() => setActiveTab(venture.id)}
              className={`px-6 py-3.5 min-h-[44px] font-sans text-xs uppercase tracking-wider font-semibold transition-all shrink-0 flex items-center justify-center ${
                activeTab === venture.id
                  ? "bg-[#D4AF37] text-[#070A11] shadow-sm"
                  : "bg-[#0C111C] border border-white/10 text-slate-400 hover:text-white hover:border-[#D4AF37]/40"
              }`}
            >
              <span>{venture.name}</span>
              {venture.acronym && <span className="ml-2 opacity-75 font-normal">[{venture.acronym}]</span>}
            </button>
          ))}
        </div>

        {/* Major Venture Feature Box */}
        <div className="bg-[#0C111C] border border-white/10 p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            
            {/* Left Column: Narrative, Story & Milestones (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between">
              <div>
                
                {/* Meta Ribbon */}
                <div className="flex flex-wrap items-center gap-3 text-xs font-sans mb-4 text-slate-400 font-medium">
                  <span className="text-[#D4AF37] font-semibold">Founded {selectedVenture.founded}</span>
                  <span aria-hidden="true">&bull;</span>
                  <span>Role: <strong className="text-white font-semibold">{selectedVenture.role}</strong></span>
                  <span aria-hidden="true">&bull;</span>
                  <span className="text-emerald-400">{selectedVenture.status}</span>
                </div>

                {/* Venture Title & Tagline */}
                <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-3">
                  {selectedVenture.name}
                </h3>
                <p className="font-serif italic text-base sm:text-lg text-slate-300 mb-6 pb-6 border-b border-white/[0.08]">
                  &ldquo;{selectedVenture.tagline}&rdquo;
                </p>

                {/* Narrative Paragraph with Optimal Measure */}
                <p className="text-sm sm:text-base text-slate-300 font-light leading-relaxed mb-6 max-w-[65ch]">
                  {selectedVenture.description}
                </p>

                {/* Detailed Story Paragraph */}
                <p className="text-xs sm:text-sm text-slate-400 font-light leading-relaxed mb-8 max-w-[65ch]">
                  {selectedVenture.detailedStory}
                </p>

                {/* Impact Metrics Ledger */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 p-6 bg-[#070A11] border border-white/[0.06] mb-8">
                  {selectedVenture.impactMetrics.map((metric, mIdx) => (
                    <div key={mIdx}>
                      <div className="font-serif text-2xl sm:text-3xl font-bold text-white tabular-nums mb-1">
                        {metric.value}
                      </div>
                      <div className="text-xs font-sans text-slate-400 leading-tight">
                        {metric.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Highlights List */}
                <div className="space-y-3 mb-8">
                  {selectedVenture.highlights.map((hl, hIdx) => (
                    <div key={hIdx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{hl}</span>
                    </div>
                  ))}
                </div>

              </div>

              {/* Action Link */}
              {selectedVenture.ctaUrl && (
                <div className="pt-6 border-t border-white/[0.08]">
                  <a
                    href={selectedVenture.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[44px] text-xs font-sans uppercase tracking-wider font-semibold text-[#070A11] bg-[#D4AF37] hover:bg-[#d8b56f] transition-colors"
                  >
                    <span>{selectedVenture.ctaLabel || "Visit Official Platform"}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only">(opens in new window)</span>
                  </a>
                </div>
              )}
            </div>

            {/* Right Column: Documentary Event Photography (5 cols) */}
            <div className="lg:col-span-5">
              <div className="relative aspect-[4/3] sm:aspect-[16/11] bg-[#070A11] border border-white/10 overflow-hidden shadow-2xl">
                <Image
                  src={selectedVenture.featuredImage}
                  alt={`${selectedVenture.name} verified documentary visual`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 520px"
                  className="object-cover object-center filter contrast-[1.03]"
                />
              </div>
              <div className="pt-3.5 flex items-center justify-between text-xs font-sans text-slate-400 border-t border-white/[0.04] mt-3">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Verified Documentary Evidence</span>
                </span>
                <span>National Network</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
