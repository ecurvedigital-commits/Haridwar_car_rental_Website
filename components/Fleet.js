"use client";
import { motion } from "framer-motion";
import { Luggage, Snowflake, ArrowUpRight, Check } from "lucide-react";
import { FLEET, waLink } from "@/lib/site";
import Reveal from "./Reveal";

// seat dots: visual hint of capacity (max 12 dots)
const Seats = ({ n, on }) => (
  <div className="flex flex-wrap gap-1.5" aria-hidden="true">
    {Array.from({ length: Math.min(n, 12) }).map((_, i) => (
      <span key={i} className={`h-2 w-2 rounded-full transition-colors duration-500 ${on ? "bg-gold" : "bg-white/25"}`} style={{ transitionDelay: `${i * 30}ms` }} />
    ))}
  </div>
);

export default function Fleet() {
  return (
    <section id="fleet" className="bg-sand/60 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Our Fleet</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Har safar ke liye <span className="italic text-gold-deep">sahi gaadi</span></h2>
          </div>
          <p className="max-w-sm text-ink/60">Sanitized, well-maintained AC gaadiyan — carrier, music system aur charging point ke saath.</p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FLEET.map((f, i) => (
            <motion.article
              key={f.name}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ delay: i * 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              whileHover="hover"
              className={`sweep group relative flex flex-col overflow-hidden rounded-2xl p-7 transition-[translate,box-shadow] duration-500 hover:-translate-y-3 hover:shadow-2xl hover:shadow-ink/25 ${f.popular ? "bg-ink text-white" : "bg-night text-white"}`}
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-2xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-60" />
              <div className="flex items-start justify-between">
                <span className="font-display text-sm tabular-nums text-gold">{String(i + 1).padStart(2, "0")}</span>
                {f.popular && <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink">Most booked</span>}
              </div>

              <p className="mt-10 font-display text-5xl font-light leading-none tracking-tight transition-transform duration-500 group-hover:translate-x-2 group-hover:text-gold">{f.seats}</p>
              <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/45">Seats</p>
              <div className="mt-5"><Seats n={f.cap} on /></div>

              <h3 className="mt-9 font-display text-2xl font-medium">{f.name}</h3>
              <p className="mt-1 text-sm text-gold/90">{f.models}</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-white/55">{f.best}</p>

              <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm text-white/75">
                <li className="flex items-center gap-3"><Luggage size={16} className="text-gold" strokeWidth={1.6} /> {f.bags}</li>
                <li className="flex items-center gap-3"><Snowflake size={16} className="text-gold" strokeWidth={1.6} /> Air conditioned</li>
                <li className="flex items-center gap-3"><Check size={16} className="text-gold" strokeWidth={1.6} /> Verified driver</li>
              </ul>

              <a href={waLink(`Hello, mujhe ${f.name} book karni hai.`)} target="_blank" rel="noopener" className="mt-7 flex items-center justify-between rounded-lg border border-white/20 px-5 py-3.5 text-sm font-semibold transition hover:border-gold hover:bg-gold hover:text-ink">
                Rate pucho <ArrowUpRight size={17} />
              </a>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
