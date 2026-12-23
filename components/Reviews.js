"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { REVIEWS } from "@/lib/site";
import Reveal from "./Reveal";
import Particles from "./Particles";

export default function Reviews() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setI((v) => (v + 1) % REVIEWS.length), 6500);
    return () => clearInterval(t);
  }, [paused, i]);
  const r = REVIEWS[i];

  return (
    <section id="reviews" className="grain relative overflow-hidden bg-forest py-24 text-white sm:py-32">
      <Particles count={14} />
      <div className="float-slow pointer-events-none absolute -bottom-40 -right-20 h-[26rem] w-[26rem] rounded-full bg-gold/10 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">Testimonials</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Yatriyon ki <span className="gold-text italic">zubaani</span></h2>
        </Reveal>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <div className="relative min-h-[17rem]">
            <Quote className="absolute -left-1 -top-6 text-gold/25" size={72} strokeWidth={1} />
            <AnimatePresence mode="wait">
              <motion.figure key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }} className="relative pt-10">
                <div className="flex gap-1 text-gold">{Array.from({ length: r.stars }).map((_, k) => <motion.span key={k} initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15 + k * 0.09, type: "spring", stiffness: 300, damping: 14 }}><Star size={18} fill="currentColor" /></motion.span>)}</div>
                <blockquote className="mt-5 font-display text-2xl font-normal leading-snug sm:text-[2rem] sm:leading-snug">“{r.text}”</blockquote>
                <figcaption className="mt-8 flex items-center gap-4">
                  <span className="ring-gold grid h-12 w-12 place-items-center rounded-full border border-gold/50 font-display text-lg text-gold">{r.name[0]}</span>
                  <span><b className="font-semibold">{r.name}</b><span className="block text-sm text-white/55">{r.from}</span></span>
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>

          <ul className="flex flex-col gap-2" role="tablist" aria-label="Reviews">
            {REVIEWS.map((x, k) => (
              <li key={x.name}>
                <button role="tab" aria-selected={k === i} onClick={() => setI(k)} className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border px-5 py-4 text-left transition ${k === i ? "border-gold/50 bg-white/10" : "border-white/10 hover:bg-white/5"}`}>
                  <span className={`grid h-10 w-10 flex-none place-items-center rounded-full font-display ${k === i ? "bg-gold text-ink" : "bg-white/10 text-white/70"}`}>{x.name[0]}</span>
                  <span className="min-w-0"><span className="block font-medium">{x.name}</span><span className="block truncate text-sm text-white/50">{x.from}</span></span>
                  {k === i && !paused && <span key={`b${i}`} className="progress-bar absolute inset-x-0 bottom-0 h-0.5 bg-gold" style={{ animationDuration: "6.5s" }} />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
