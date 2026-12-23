"use client";
import { Phone, MessageSquareText } from "lucide-react";
import { SITE, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { trackCall, trackWhatsApp } from "@/lib/track";

export default function FloatingActions() {
  return (
    <>
      {/* desktop floating */}
      <div className="fixed bottom-6 right-6 z-50 hidden flex-col items-end gap-3 md:flex">
        <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} aria-label="Call" className="grid h-12 w-12 place-items-center rounded-full bg-gold text-ink shadow-xl shadow-black/30 transition hover:scale-110"><Phone size={20} /></a>
        <a href={waLink()} target="_blank" rel="noopener" onClick={trackWhatsApp} aria-label="WhatsApp" className="pulse-ring group relative flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-2xl shadow-black/30 transition hover:scale-110">
          <WhatsAppIcon className="h-7 w-7" />
          <span className="pointer-events-none absolute right-[68px] whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-sm font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">Chat on WhatsApp</span>
        </a>
      </div>
      {/* mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-3 border-t border-white/10 bg-ink/95 backdrop-blur-xl md:hidden">
        <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} className="flex items-center justify-center gap-2 py-4 text-sm font-semibold text-gold"><Phone size={17} /> Call</a>
        <a href={waLink()} target="_blank" rel="noopener" onClick={trackWhatsApp} className="flex items-center justify-center gap-2 bg-[#25D366] py-4 text-sm font-semibold text-white"><WhatsAppIcon className="h-5 w-5" /> WhatsApp</a>
        <a href="#enquiry" className="flex items-center justify-center gap-2 py-4 text-sm font-semibold text-white"><MessageSquareText size={17} /> Enquiry</a>
      </div>
    </>
  );
}
