"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { FAQS } from "@/lib/site";
import Reveal from "./Reveal";

export default function Faq({ items = FAQS }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="bg-sand/60 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 lg:grid-cols-[.8fr_1.2fr] lg:gap-20">
        <Reveal className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">FAQ</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Aksar puche jaane wale <span className="italic text-gold-deep">sawal</span></h2>
          <p className="mt-5 text-ink/60">Aur koi sawal? WhatsApp ya call karein — hum 15 minute mein jawab dete hain.</p>
        </Reveal>
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {items.map((f, i) => (
            <motion.div key={f.q} initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-30px" }} transition={{ delay: i * 0.07, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="group flex w-full items-center justify-between gap-6 py-6 text-left">
                <span className={`font-display text-xl transition-colors sm:text-2xl ${open === i ? "text-ink" : "text-ink/75 group-hover:text-ink"}`}>{f.q}</span>
                <motion.span animate={{ rotate: open === i ? 45 : 0 }} transition={{ duration: 0.3 }} className={`grid h-9 w-9 flex-none place-items-center rounded-full border transition-colors ${open === i ? "border-gold-deep bg-gold text-ink" : "border-ink/20 text-ink/60"}`}><Plus size={17} /></motion.span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                    <p className="max-w-2xl pb-7 leading-relaxed text-ink/65">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
