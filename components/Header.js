"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Phone, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SITE } from "@/lib/site";
import { trackCall } from "@/lib/track";

const LINKS = [["Destinations", "/#destinations"], ["Char Dham", "/#chardham"], ["Fleet", "/#fleet"], ["Packages", "/#packages"], ["Reviews", "/#reviews"], ["FAQ", "/#faq"]];

export function Logo({ className = "" }) {
  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 bg-gold/10">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-gold" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 20 9.5 8l3.5 6 2-3 6 9Z" /><circle cx="17.5" cy="5.5" r="1.6" />
        </svg>
      </span>
      <span className="font-display text-xl font-semibold leading-none tracking-tight">
        {SITE.name}
        <small className="mt-1 block font-sans text-[10px] font-medium uppercase tracking-[0.28em] text-gold">Taxi · Char Dham Yatra</small>
      </span>
    </span>
  );
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 50);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled ? "bg-ink/85 py-2.5 shadow-[0_8px_30px_rgba(0,0,0,.35)] backdrop-blur-xl" : "py-5"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5">
        <Link href="/" className="text-white" aria-label={SITE.name}><Logo /></Link>
        <nav className="hidden items-center gap-8 text-[13px] font-medium uppercase tracking-[0.14em] text-white/80 lg:flex">
          {LINKS.map(([l, h]) => (
            <a key={l} href={h} className="relative py-1 transition-colors hover:text-white after:absolute after:-bottom-0.5 after:left-0 after:h-px after:w-0 after:bg-gold after:transition-all after:duration-300 hover:after:w-full">{l}</a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} className="hidden items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-[#e6bd6c] sm:flex">
            <Phone size={15} /> {SITE.phone}
          </a>
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-10 w-10 place-items-center rounded-full border border-white/20 text-white lg:hidden">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="mx-4 mt-3 rounded-2xl border border-white/10 bg-ink/95 p-3 text-white shadow-2xl backdrop-blur-xl lg:hidden">
            {LINKS.map(([l, h]) => (
              <a key={l} href={h} onClick={() => setOpen(false)} className="block rounded-xl px-4 py-3 text-[15px] font-medium text-white/85 hover:bg-white/5">{l}</a>
            ))}
            <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 font-semibold text-ink"><Phone size={16} /> {SITE.phone}</a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
