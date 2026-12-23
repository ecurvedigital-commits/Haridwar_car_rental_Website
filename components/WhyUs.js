"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import * as Icons from "lucide-react";
import { WHY, STEPS } from "@/lib/site";
import Reveal from "./Reveal";

export default function WhyUs() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const line = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const carL = useTransform(line, (v) => `${v * 100}%`);

  return (
    <section id="why" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Why choose us</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Kyun chunein <span className="italic text-gold-deep">humein?</span></h2>
        </Reveal>

        <div className="mt-14 grid overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3 [&>*]:bg-ivory gap-px">
          {WHY.map((w, i) => {
            const Icon = Icons[w.icon] || Icons.Star;
            return (
              <Reveal key={w.title} delay={(i % 3) * 0.08} y={24}>
                <div className="group relative h-full p-8 transition-colors duration-500 hover:bg-ink sm:p-10">
                  <div className="ring-gold grid h-12 w-12 place-items-center rounded-full border border-gold-deep/40 text-gold-deep transition duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                    <Icon size={22} strokeWidth={1.6} className="transition-transform duration-500 group-hover:rotate-[360deg] group-hover:scale-110" />
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-medium transition-colors group-hover:text-white">{w.title}</h3>
                  <p className="mt-3 leading-relaxed text-ink/60 transition-colors group-hover:text-white/65">{w.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* how it works */}
        <div ref={ref} className="mt-28">
          <Reveal className="text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">How it works</p>
            <h2 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">Booking sirf <span className="italic text-gold-deep">3 steps</span> mein</h2>
          </Reveal>
          <div className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            <div className="absolute left-[16.6%] right-[16.6%] top-8 hidden h-px bg-ink/15 md:block">
              <motion.div style={{ scaleX: line }} className="h-full origin-left bg-gold-deep" />
              <motion.span style={{ left: carL }} className="absolute -top-[22px] -translate-x-1/2 text-gold-deep"><Icons.Car size={28} strokeWidth={1.6} className="bob" /></motion.span>
            </div>
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.15} className="relative text-center">
                <motion.div initial={{ scale: 0.3, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: i * 0.18 }} className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold-deep/50 bg-ivory font-display text-xl text-gold-deep shadow-[0_0_0_8px_var(--color-ivory)]">{s.n}</motion.div>
                <h3 className="mt-6 font-display text-2xl font-medium">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-ink/60">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
