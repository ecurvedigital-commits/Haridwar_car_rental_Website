"use client";
import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import { PACKAGES, waLink } from "@/lib/site";
import Reveal from "./Reveal";

function Par({ src, alt, sizes }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 scale-[1.16] transition-[scale] duration-[1400ms] ease-out group-hover:scale-[1.26]">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </motion.div>
    </div>
  );
}

export default function Packages() {
  return (
    <section id="packages" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5">
        <Reveal className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Tour Packages</p>
          <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Popular <span className="italic text-gold-deep">taxi packages</span></h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {PACKAGES.map((p, i) => (
            <Reveal key={p.title} delay={(i % 3) * 0.1} className={i === 0 ? "lg:col-span-2" : ""}>
              <a
                href={waLink(`Hello, mujhe "${p.title}" package ki details aur fare chahiye.`)}
                target="_blank"
                rel="noopener"
                className={`group relative block overflow-hidden rounded-2xl bg-ink ${i === 0 ? "h-[26rem] lg:h-[28rem]" : "h-[26rem] lg:h-[28rem]"}`}
              >
                <Par src={`/places/${p.place}-${i === 0 ? 1 : 2}.jpg`} alt={p.title} sizes={i === 0 ? "(max-width:1024px) 100vw, 66vw" : "(max-width:768px) 100vw, 33vw"} />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent transition-opacity duration-500 group-hover:from-ink/95" />
                <span className="absolute left-5 top-5 rounded-full border border-white/30 bg-ink/40 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">{p.tag}</span>
                <span className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-white text-ink opacity-0 transition duration-500 group-hover:rotate-12 group-hover:opacity-100"><ArrowUpRight size={20} /></span>
                <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                  <p className="flex items-center gap-2 text-[13px] font-medium text-gold"><CalendarClock size={15} /> {p.days}</p>
                  <h3 className="mt-2 font-display text-2xl font-medium sm:text-3xl">{p.title}</h3>
                  <div className="grid grid-rows-[0fr] transition-all duration-500 group-hover:grid-rows-[1fr] max-md:grid-rows-[1fr]">
                    <p className="overflow-hidden text-sm leading-relaxed text-white/70"><span className="mt-3 block">{p.route}</span></p>
                  </div>
                  <p className="mt-4 text-sm font-semibold underline decoration-gold decoration-2 underline-offset-[6px]">Get best price</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
