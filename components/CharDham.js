"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Route } from "lucide-react";
import { PLACES, waLink } from "@/lib/site";
import Reveal from "./Reveal";
import Particles from "./Particles";

export default function CharDham() {
  const dhams = PLACES.filter((p) => p.group === "chardham");
  const [hover, setHover] = useState(2);

  return (
    <section id="chardham" className="grain relative overflow-hidden bg-night py-24 text-white sm:py-32">
      <div className="float-slow pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[60rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <Particles count={16} />
      <div className="relative mx-auto max-w-7xl px-5">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold">Uttarakhand Char Dham</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Yamunotri se Badrinath tak — <span className="gold-text italic">ek yaadgaar yatra</span></h2>
          <p className="mt-5 text-lg text-white/60">Haridwar se shuru hokar nadiyon aur ghatiyon ke beech, poori Char Dham yatra hamari AC taxi ke saath — aaram se, safely.</p>
        </Reveal>

        <div className="mt-16 flex flex-col gap-3 lg:h-[34rem] lg:flex-row" onMouseLeave={() => setHover(2)}>
          {dhams.map((p, i) => {
            const on = hover === i;
            return (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                tabIndex={0}
                style={{ flexGrow: on ? 3.2 : 1 }}
                className="group relative min-h-[28rem] flex-1 basis-0 overflow-hidden rounded-2xl transition-[flex-grow] duration-700 ease-[cubic-bezier(.22,1,.36,1)] max-lg:!flex-none lg:min-h-0"
              >
                <Image src={`/places/${p.id}-1.jpg`} alt={`${p.name} Dham`} fill sizes="(max-width:1024px) 100vw, 40vw" className={`object-cover transition-transform duration-[1400ms] ease-out ${on ? "scale-105" : "scale-110"}`} />
                <div className={`absolute inset-0 transition-opacity duration-700 ${on ? "bg-gradient-to-t from-ink/95 via-ink/25 to-transparent" : "bg-gradient-to-t from-ink/90 via-ink/40 to-ink/20"}`} />

                <span className="ring-gold absolute left-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-gold/60 bg-ink/40 font-display text-lg text-gold backdrop-blur">{p.num}</span>

                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h3 className="font-display text-3xl font-medium lg:[writing-mode:horizontal-tb]">{p.name}</h3>
                  <div className={`grid transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] max-lg:!grid-rows-[1fr] ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-white/75">{p.blurb}</p>
                      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-gold">
                        <span className="flex items-center gap-1.5"><CalendarDays size={14} /> {p.season}</span>
                        <span className="flex items-center gap-1.5"><Route size={14} /> {p.km}</span>
                      </p>
                      <a href={waLink(`Hello, mujhe ${p.name} yatra ke liye taxi chahiye.`)} target="_blank" rel="noopener" className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold">
                        Quote lein <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
