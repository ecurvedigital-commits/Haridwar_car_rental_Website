"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Clock, Route, CalendarDays } from "lucide-react";
import Link from "next/link";
import { PLACES, waLink } from "@/lib/site";
import Reveal from "./Reveal";

const LIST = PLACES.filter((p) => p.id !== "haridwar");

export default function Destinations() {
  const [active, setActive] = useState(0);
  const [photo, setPhoto] = useState(1);
  const p = LIST[active];

  const select = (k) => { setActive(k); setPhoto(1); };
  useEffect(() => {
    const t = setInterval(() => setPhoto((v) => (v % p.photos) + 1), 4200);
    return () => clearInterval(t);
  }, [p.photos, active, photo]);

  return (
    <section id="destinations" className="relative bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Destinations</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Har rasta, ek <span className="italic text-gold-deep">yaadgaar</span> safar</h2>
          <p className="mt-5 text-lg text-ink/60">Haridwar se shuru hone wale {LIST.length} sabse popular routes. Ek destination chuniye aur dekhiye distance, time aur best season.</p>
        </Reveal>

        <div className="mt-14 grid gap-8 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr]">
          {/* selector */}
          <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0" role="tablist" aria-label="Destinations">
            {LIST.map((d, k) => (
              <button
                key={d.id}
                role="tab"
                aria-selected={k === active}
                onClick={() => select(k)}
                className={`group relative flex flex-none items-center gap-4 rounded-full border px-5 py-3 text-left transition-all duration-300 lg:rounded-none lg:border-0 lg:border-b lg:border-ink/10 lg:bg-transparent lg:px-2 lg:py-5 ${k === active ? "border-ink bg-ink text-white lg:text-ink" : "border-ink/15 bg-white text-ink/70 hover:text-ink"}`}
              >
                <span className={`hidden font-display text-sm tabular-nums lg:block ${k === active ? "text-gold-deep" : "text-ink/35"}`}>{String(k + 1).padStart(2, "0")}</span>
                <span className="flex-1">
                  <span className={`block whitespace-nowrap font-display text-lg transition-transform duration-300 lg:text-2xl ${k === active ? "lg:translate-x-2" : "lg:group-hover:translate-x-1"}`}>{d.name}</span>
                  <span className="hidden text-xs text-ink/45 lg:block">{d.km} · {d.time}</span>
                </span>
                {k === active && <motion.span layoutId="dest-underline" className="absolute inset-x-0 -bottom-px hidden h-0.5 bg-gold-deep lg:block" />}
              </button>
            ))}
          </div>

          {/* showcase */}
          <div className="min-w-0">
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-ink shadow-2xl shadow-ink/20 sm:aspect-[16/10]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={`${p.id}-${photo}`} initial={{ opacity: 0, scale: 1.02 }} animate={{ opacity: 1, scale: 1.12 }} exit={{ opacity: 0 }} transition={{ opacity: { duration: 0.9 }, scale: { duration: 7, ease: "linear" } }} className="absolute inset-0">
                  <Image src={`/places/${p.id}-${photo}.jpg`} alt={`${p.name} — ${p.gate}`} fill sizes="(max-width:1024px) 100vw, 60vw" className="object-cover" />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9">
                <AnimatePresence mode="wait">
                  <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }} className="text-white">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-gold">{p.gate}</p>
                    <h3 className="mt-2 font-display text-4xl font-medium sm:text-6xl">{p.name}</h3>
                    <p className="mt-3 max-w-xl text-white/80 sm:text-lg">{p.blurb}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* thumbs */}
              <div className="absolute right-4 top-4 flex gap-2 sm:right-6 sm:top-6">
                {Array.from({ length: p.photos }).map((_, k) => (
                  <button key={k} onClick={() => setPhoto(k + 1)} aria-label={`Photo ${k + 1}`} className={`relative h-12 w-12 overflow-hidden rounded-lg border-2 transition sm:h-14 sm:w-14 ${photo === k + 1 ? "border-gold" : "border-white/40 opacity-75 hover:opacity-100"}`}>
                    <Image src={`/places/${p.id}-${k + 1}.jpg`} alt="" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="mt-6 grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto]">
                {[[Route, "Distance", p.km], [Clock, "Drive time", p.time], [CalendarDays, "Best season", p.season]].map(([Icon, l, v]) => (
                  <div key={l} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white px-5 py-4">
                    <Icon size={20} className="flex-none text-gold-deep" strokeWidth={1.6} />
                    <div className="min-w-0"><p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-ink/45">{l}</p><p className="truncate font-medium">{v}</p></div>
                  </div>
                ))}
                <div className="flex gap-2">
                  <a href={waLink(`Hello, mujhe Haridwar se ${p.name} ke liye taxi chahiye.`)} target="_blank" rel="noopener" className="group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink px-6 py-4 text-sm font-semibold text-white transition hover:bg-night">
                    Get Quote <ArrowUpRight size={18} className="text-gold transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <Link href={`/taxi/haridwar-to-${p.id}-taxi`} className="grid place-items-center rounded-2xl border border-ink/15 px-4 text-sm font-semibold text-ink/70 transition hover:border-ink hover:text-ink" aria-label={`Haridwar to ${p.name} taxi details`}>Details</Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
