import Link from "next/link";
import Image from "next/image";
import { Phone, Mail, MapPin } from "lucide-react";
import BookingForm from "./BookingForm";
import Reveal from "./Reveal";
import Particles from "./Particles";
import { Logo } from "./Header";
import { SITE, SEO_PAGES } from "@/lib/site";

export function Cta({ defaultDestination = "" }) {
  return (
    <section className="grain relative isolate overflow-hidden bg-ink py-24 text-white sm:py-32">
      <Image src="/places/badrinath-3.jpg" alt="" fill sizes="100vw" className="kb-loop -z-20 object-cover opacity-45" />
      <Particles count={20} className="-z-10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/40" />
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 lg:grid-cols-[1.1fr_.9fr]">
        <Reveal x={-40} y={0}>
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">Book your journey</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight sm:text-6xl">Aaj hi apni Uttarakhand yatra <span className="gold-text italic">book karein</span></h2>
          <p className="mt-6 max-w-lg text-lg text-white/70">Form bharein — hamari team 15 minute mein best fare ke saath contact karegi. Peak season (May–June) mein jaldi booking karein.</p>
          <a href={`tel:${SITE.phoneRaw}`} className="pulse-ring mt-8 inline-flex items-center gap-3 rounded-full border border-white/25 px-7 py-4 text-lg font-semibold transition hover:border-gold hover:bg-gold hover:text-ink"><Phone size={20} /> {SITE.phone}</a>
        </Reveal>
        <Reveal x={40} y={0}><BookingForm defaultDestination={defaultDestination} /></Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink pb-24 pt-16 text-white/70 md:pb-10">
      <Reveal className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Logo className="text-white" />
          <p className="mt-5 max-w-sm text-sm leading-relaxed">{SITE.tagline}. Haridwar, Rishikesh, Mussoorie, Char Dham aur poore Uttarakhand ke liye trusted taxi service.</p>
        </div>
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Popular Routes</p>
          <ul className="mt-5 grid gap-2.5 text-sm">
            {SEO_PAGES.slice(0, 7).map((p) => <li key={p.slug}><Link className="transition hover:text-gold" href={`/taxi/${p.slug}`}>{p.title}</Link></li>)}
          </ul>
        </div>
        <div className="space-y-4 text-sm">
          <p className="text-[12px] font-semibold uppercase tracking-[0.25em] text-gold">Contact</p>
          <p className="flex gap-3"><Phone size={16} className="mt-0.5 flex-none text-gold" /> <a href={`tel:${SITE.phoneRaw}`} className="hover:text-white">{SITE.phone}</a></p>
          <p className="flex gap-3"><Mail size={16} className="mt-0.5 flex-none text-gold" /> {SITE.email}</p>
          <p className="flex gap-3"><MapPin size={16} className="mt-0.5 flex-none text-gold" /> {SITE.address}</p>
        </div>
      </Reveal>
      <p className="mx-auto mt-14 max-w-7xl border-t border-white/10 px-5 pt-6 text-xs text-white/40">© {new Date().getFullYear()} {SITE.name}. Photos: Wikimedia Commons (CC) — launch se pehle apni photos se replace karein.</p>
    </footer>
  );
}
