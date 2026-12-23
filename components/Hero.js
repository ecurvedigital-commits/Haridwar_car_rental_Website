"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Phone, Star, ShieldCheck, ArrowDown, MapPin } from "lucide-react";
import BookingForm from "./BookingForm";
import Particles from "./Particles";
import { SITE, PLACES, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { trackCall, trackWhatsApp } from "@/lib/track";

const SLIDES = ["kedarnath", "rishikesh", "mussoorie", "haridwar"].map((id) => PLACES.find((p) => p.id === id));

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } };
const item = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } };

export default function Hero() {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [i]);

  const slide = SLIDES[i];

  return (
    <section ref={ref} className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* background slideshow */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 -z-20">
        <AnimatePresence initial={false}>
          <motion.div key={slide.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.6, ease: "easeInOut" }} className="absolute inset-0">
            <Image src={`/places/${slide.id}-1.jpg`} alt={`${slide.name} — ${slide.gate}`} fill priority={i === 0} sizes="100vw" quality={80} className="kenburns object-cover" />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      <Particles count={18} className="-z-10" />
      {/* overlays */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/90 via-ink/55 to-ink/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/60" />

      <motion.div style={{ opacity: fade }} className="mx-auto flex w-full max-w-7xl flex-1 items-center px-5 pb-32 pt-32 lg:pb-40">
        <div className="grid w-full items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
          <motion.div variants={container} initial="hidden" animate="show" className="text-white">
            <motion.div variants={item} className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-medium">
              <span className="flex text-gold">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={13} fill="currentColor" />)}</span>
              <span className="text-white/90">4.9 rating · 1,500+ happy travellers</span>
            </motion.div>

            <motion.h1 variants={item} className="mt-6 font-display text-[2.6rem] font-medium leading-[1.04] tracking-tight sm:text-6xl xl:text-7xl">
              Haridwar Taxi &amp; <span className="gold-text italic">Char Dham</span> Yatra Specialists
            </motion.h1>

            <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Mussoorie, Rishikesh, Nainital, Kedarnath, Badrinath — Devbhoomi Uttarakhand ke har kone tak <span className="text-white">safe, AC aur anubhavi drivers</span> ke saath.
            </motion.p>

            <motion.div variants={item} className="mt-9 flex flex-wrap gap-3">
              <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} className="flex items-center gap-2.5 rounded-full bg-gold px-7 py-4 text-[15px] font-semibold text-ink shadow-xl shadow-gold/20 transition hover:-translate-y-0.5 hover:bg-[#e6bd6c]">
                <Phone size={18} /> Call Now
              </a>
              <a href={waLink()} target="_blank" rel="noopener" onClick={trackWhatsApp} className="flex items-center gap-2.5 rounded-full bg-[#25D366] px-7 py-4 text-[15px] font-semibold text-white shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:brightness-110">
                <WhatsAppIcon className="h-5 w-5" /> WhatsApp
              </a>
              <a href="#destinations" className="glass flex items-center gap-2.5 rounded-full px-7 py-4 text-[15px] font-semibold transition hover:bg-white hover:text-ink">
                <MapPin size={18} /> Explore Destinations
              </a>
            </motion.div>

            <motion.ul variants={item} className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-white/75">
              {["24×7 Pickup", "Fixed Fare", "AC Cars", "Verified Drivers"].map((t) => (
                <li key={t} className="flex items-center gap-2"><ShieldCheck size={16} className="text-gold" /> {t}</li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 1, ease: [0.22, 1, 0.36, 1] }}>
            <BookingForm id="hero-form" compact />
          </motion.div>
        </div>
      </motion.div>

      {/* slide indicator */}
      <div className="absolute inset-x-0 bottom-0 z-10 border-t border-white/10 bg-gradient-to-t from-ink/80 to-transparent">
        <div className="mx-auto flex max-w-7xl items-end justify-between gap-6 px-5 pb-8 pt-6 max-md:pb-20">
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div key={slide.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5 }}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">Now showing</p>
                <p className="mt-1 truncate font-display text-xl text-white sm:text-2xl">{slide.name} <span className="hidden text-sm font-sans text-white/55 sm:inline">— {slide.gate}</span></p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2.5">
            {SLIDES.map((s, k) => (
              <button key={s.id} onClick={() => setI(k)} aria-label={`Show ${s.name}`} className="group relative h-8 w-8 sm:w-14">
                <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 overflow-hidden rounded bg-white/25">
                  {k === i && <span key={`p${i}`} className="progress-bar absolute inset-0 bg-gold" />}
                  {k < i && <span className="absolute inset-0 bg-white/70" />}
                </span>
              </button>
            ))}
          </div>
          <a href="#destinations" aria-label="Scroll down" className="hidden h-12 w-12 flex-none place-items-center rounded-full border border-white/25 text-white transition hover:border-gold hover:text-gold lg:grid">
            <ArrowDown size={18} className="cue" />
          </a>
        </div>
      </div>
    </section>
  );
}
