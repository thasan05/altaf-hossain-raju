"use client";

import React, { useActionState, useEffect, useState } from "react";
import { sendMessage, type MessageState } from "@/app/message";
import type { LivePortfolioData } from "@/lib/site-data";
import LinkedinIcon from "@/components/icons/LinkedinIcon";
import {
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle2,
  Copy,
  Check,
  ArrowUpRight,
  AlertCircle,
  MessageCircle,
  Building
} from "lucide-react";

interface ContactSectionProps {
  profile: LivePortfolioData["profile"];
  sectionConfig?: {
    customTitle?: string | null;
    customSubtitle?: string | null;
  };
}

export default function ContactSection({ profile, sectionConfig }: ContactSectionProps) {
  const { contact } = profile;

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [intent, setIntent] = useState("Keynote / Speaker Engagement");
  const [state, send, sending] = useActionState<MessageState, FormData>(sendMessage, {});
  const kept = state.values ?? {};

  // Sync intent from URL query or hash params (e.g. #contact?intent=speaker)
  useEffect(() => {
    const syncIntentFromUrl = () => {
      try {
        const hash = window.location.hash;
        const search = window.location.search;
        const fullUrl = new URL(window.location.href);
        const intentParam = fullUrl.searchParams.get("intent");

        if (intentParam === "speaker" || hash.includes("intent=speaker") || search.includes("intent=speaker")) {
          setIntent("Keynote / Speaker Engagement");
        } else if (intentParam === "consultation" || hash.includes("intent=consultation") || search.includes("intent=consultation")) {
          setIntent("Commercial Strategy & P&L");
        } else if (intentParam === "mentorship" || hash.includes("intent=mentorship") || search.includes("intent=mentorship")) {
          setIntent("Youth Mentorship & Masterclass");
        }
        // "#contact?intent=…" matches no element, so the browser doesn't scroll by itself.
        // The plain address afterwards lets the same button work a second time.
        if (hash.startsWith("#contact?")) {
          document.getElementById("contact")?.scrollIntoView();
          window.history.replaceState(null, "", "#contact");
        }
      } catch {
        // Safe fallback in static contexts
      }
    };

    syncIntentFromUrl();
    window.addEventListener("hashchange", syncIntentFromUrl);
    return () => window.removeEventListener("hashchange", syncIntentFromUrl);
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(contact.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const cleanPhone = (contact.whatsappNumber || contact.phone).replace(/[^0-9]/g, "");
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=Hello%20Altaf%20Hossain%20Raju,%20reaching%20out%20via%20your%20portfolio.`;

  return (
    <section id="contact" className="py-24 sm:py-32 lg:py-36 border-b border-white/[0.08] bg-[#070A11] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-16 pb-8 border-b border-white/[0.08] gap-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-[1.12]">
              {sectionConfig?.customTitle || "Executive Inquiries & Direct Dialogue"}
            </h2>
          </div>
          <p className="text-slate-400 text-sm sm:text-base max-w-md font-light leading-relaxed">
            {sectionConfig?.customSubtitle ||
              "Open for executive FMCG leadership opportunities, keynote symposiums, corporate training masterclasses, and strategic community partnerships."}
          </p>
        </div>

        {/* 2-Column Monograph Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left Column: Direct Dossier Channels (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Direct Email Card */}
            <div className="bg-[#0C111C] border border-white/10 p-6 sm:p-8 flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-[#070A11] border border-white/10 flex items-center justify-center text-[#D4AF37] shrink-0">
                  <Mail className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-sans font-semibold uppercase tracking-widest text-[#D4AF37] block mb-1">
                    Direct Email
                  </span>
                  <a
                    href={`mailto:${contact.email}`}
                    className="font-sans text-sm sm:text-base text-white hover:text-[#D4AF37] transition-colors break-all"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="w-11 h-11 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white transition-colors"
                title="Copy Email Address"
                aria-label="Copy Email Address"
              >
                {copiedEmail ? <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              </button>
            </div>

            {/* Direct Phone & WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#0C111C] border border-white/10 p-5">
                <div className="flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  <Phone className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Direct Line</span>
                </div>
                <a
                  href={`tel:${contact.phone}`}
                  className="font-sans text-xs sm:text-sm text-white hover:text-[#D4AF37] transition-colors block font-medium"
                >
                  {contact.phone}
                </a>
              </div>

              <div className="bg-[#0C111C] border border-white/10 p-5">
                <div className="flex items-center gap-2 text-xs font-sans font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>WhatsApp</span>
                </div>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans text-xs sm:text-sm text-white hover:text-emerald-300 transition-colors block font-medium"
                >
                  <span>Direct Message &rarr;</span>
                  <span className="sr-only">(opens in new window)</span>
                </a>
              </div>
            </div>

            {/* Official LinkedIn */}
            <div className="bg-[#0C111C] border border-white/10 p-6 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-[#070A11] border border-white/10 flex items-center justify-center text-sky-400 shrink-0">
                  <LinkedinIcon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-sans font-semibold uppercase tracking-wider text-slate-400 mb-0.5">
                    Verified LinkedIn
                  </div>
                  <div className="font-serif text-base font-semibold text-white">
                    24,000+ Professional Network
                  </div>
                </div>
              </div>
              <a
                href={contact.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-sans font-semibold uppercase tracking-wider text-[#D4AF37] hover:underline flex items-center gap-1 min-h-[44px]"
              >
                <span>Connect</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sr-only">(opens in new window)</span>
              </a>
            </div>

            {/* Geographic Residence */}
            <div className="bg-[#0C111C] border border-white/10 p-5 flex items-start gap-3.5 text-xs text-slate-400 font-sans">
              <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <span className="text-slate-200 block mb-0.5">{contact.address}</span>
                <span>Origins: {contact.origin}</span>
              </div>
            </div>

            {(contact.references?.length ?? 0) > 0 && (
              <div className="pt-6 border-t border-white/[0.08]">
                <div className="text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
                  <Building className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Verified Corporate Supervisor References</span>
                </div>
                <div className="space-y-3 text-xs font-sans bg-[#070A11] p-5 border border-white/[0.06]">
                  {contact.references!.map((r, i) => (
                    <div key={r.name} className={i > 0 ? "pt-3 border-t border-white/[0.06]" : undefined}>
                      <div className="font-semibold text-slate-100 text-sm">{r.name}</div>
                      <div className="text-slate-400">{r.position}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Architectural Message Dispatcher (7 cols) */}
          <div className="lg:col-span-7 bg-[#0C111C] border border-white/10 p-8 sm:p-12">
            <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white mb-2">
              Dispatch an Inquiry
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 font-light mb-8 max-w-[65ch]">
              Choose what this is about and write a short message. It goes straight to him.
            </p>

            {state.error && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-6 p-4 bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{state.error}</span>
              </div>
            )}

            {state.sent && (
              <div
                role="alert"
                aria-live="polite"
                className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3 text-emerald-300 text-xs"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Thank you. Your message has been sent.</span>
              </div>
            )}

            {!state.sent && <form action={send} className="space-y-6">
              <input type="hidden" name="subject" value={intent} />
              
              {/* Anti-spam Honeypot */}
              <input
                type="text"
                name="website"
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
                autoComplete="off"
              />

              {/* Inquiry Objective Picker */}
              <div>
                <label className="block text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-3">
                  Inquiry Objective *
                </label>
                <div
                  role="radiogroup"
                  aria-label="Inquiry Objective"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                >
                  {[
                    "Keynote / Speaker Engagement",
                    "Commercial Strategy & P&L",
                    "Youth Mentorship & Masterclass",
                    "Executive Media / Interview",
                  ].map((intentOption) => (
                    <button
                      type="button"
                      key={intentOption}
                      role="radio"
                      aria-checked={intent === intentOption}
                      onClick={() => setIntent(intentOption)}
                      className={`px-4 py-3.5 min-h-[44px] text-xs font-sans text-left border transition-all flex items-center ${
                        intent === intentOption
                          ? "bg-[#D4AF37] text-[#070A11] font-bold border-[#D4AF37] shadow-sm"
                          : "bg-[#070A11] border-white/10 text-slate-400 hover:text-white hover:border-[#D4AF37]/40"
                      }`}
                    >
                      {intentOption}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name & Email Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    name="name"
                  defaultValue={kept.name}
                    placeholder="e.g. Mahfuz Rahman"
                    className="w-full px-4 py-3.5 bg-[#070A11] border border-white/10 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:border-[#D4AF37] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-2">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    required
                    name="email"
                  defaultValue={kept.email}
                    placeholder="e.g. mahfuz@example.com"
                    className="w-full px-4 py-3.5 bg-[#070A11] border border-white/10 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:border-[#D4AF37] transition-colors"
                  />
                </div>
              </div>

              {/* Organization */}
              <div>
                <label htmlFor="organization" className="block text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Company / Institutional Affiliation (Optional)
                </label>
                <input
                  type="text"
                  id="organization"
                  name="organization"
                  defaultValue={kept.organization}
                  placeholder="e.g. Multinational, University, Chamber"
                  className="w-full px-4 py-3.5 bg-[#070A11] border border-white/10 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className="block text-xs font-sans font-semibold uppercase tracking-wider text-slate-300 mb-2">
                  Scope of Inquiry &bull; Details *
                </label>
                <textarea
                  id="message"
                  required
                  rows={4}
                  name="message"
                  defaultValue={kept.message}
                  placeholder="Describe the opportunity, keynote date, venue, or commercial agenda..."
                  className="w-full px-4 py-3.5 bg-[#070A11] border border-white/10 text-white placeholder-slate-500 text-base sm:text-sm focus:outline-none focus:border-[#D4AF37] transition-colors resize-none"
                />
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={sending}
                className="w-full py-4 min-h-[48px] text-xs font-sans uppercase tracking-widest font-bold text-[#070A11] bg-[#D4AF37] hover:bg-[#d8b56f] transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                <span>{sending ? "Sending" : "Send message"}</span>
                <Send className="w-4 h-4" aria-hidden="true" />
              </button>

            </form>}
          </div>

        </div>

      </div>
    </section>
  );
}
