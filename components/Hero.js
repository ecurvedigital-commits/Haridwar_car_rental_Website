"use client";
import { useCallback, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Phone, Star, ShieldCheck, MapPin } from "lucide-react";
import BookingForm from "./BookingForm";
import Particles from "./Particles";
import TaxiRoute from "./hero/TaxiRoute";
import PhotoReveal from "./hero/PhotoReveal";
import { SITE, PLACES, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./Icons";
import { trackCall, trackWhatsApp } from "@/lib/track";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.2 } } };
const item = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } } };

export default function Hero() {
  const [i, setI] = useState(0);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // the taxi drives the hero: when it halts, that stop's photo opens up from the car
  const bg = useRef(null);
  const seq = useRef(0);
  const [target, setTarget] = useState(1);
  const [driving, setDriving] = useState(false);
  const [layers, setLayers] = useState([{ key: 0, place: PLACES[0], x: 0, y: 0, r: 0 }]);
  const depart = useCallback((n) => { setTarget(n); setDriving(true); }, []);
  const arrive = useCallback((n, at) => {
    setI(n);
    setTarget((n + 1) % PLACES.length);
    setDriving(false);
    const b = bg.current.getBoundingClientRect();
    const x = at.x - b.left, y = at.y - b.top;   
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; // swap at once, no opening circle
    const r = calm ? 0 : Math.ceil(Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y)));
    const key = ++seq.current;
    setLayers((l) => [...l.slice(-2), { key, place: PLACES[n], x, y, r }]);
  }, []);
  const covered = useCallback((key) => setLayers((l) => (l[l.length - 1].key === key ? l.slice(-1) : l)), []);

  return (
    <section ref={ref} className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* background slideshow */}
      <div className="absolute inset-0 -z-20 overflow-hidden [clip-path:inset(0)]">
      <motion.div ref={bg} style={{ y: bgY }} className="absolute inset-0">
        <PhotoReveal layers={layers} upcoming={PLACES[target]} onCovered={covered} />
      </motion.div>
      </div>
      <Particles count={18} className="-z-10" />
      {/* overlays */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/50 to-transparent" />
      {/* lifts at a destination so its photo shows clearly, dims again on the road */}
      <div className={`absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/60 transition-opacity duration-1000 ${driving ? "opacity-100" : "opacity-60"}`} />

      <div className="flex w-full flex-1 pt-28 max-md:pb-24 lg:pt-20">
        {/* phones: text, taxi route, form. desktop: text + form, route full-width below */}
        <div className="grid w-full grid-cols-1 content-between items-center gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,44.75rem)_minmax(0,31.5rem)_minmax(0,1fr)] lg:gap-x-5 lg:gap-y-2">
          <motion.div style={{ opacity: fade }} variants={container} initial="hidden" animate="show" className="px-5 text-white lg:col-start-2 lg:px-0">
            <motion.div variants={item} className="glass inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13px] font-medium">
              <span className="flex text-gold">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={13} fill="currentColor" />)}</span>
              <span className="text-white/90">4.9 rating · 1,500+ happy travellers</span>
            </motion.div>

            <motion.h1 variants={item} className="mt-6 font-display text-[2.6rem] font-medium leading-[1.04] tracking-tight sm:text-6xl xl:text-7xl">
              Haridwar Taxi &amp; <span className="gold-text italic">Char Dham</span> Yatra Specialists
            </motion.h1>

            <motion.p variants={item} className="mt-6 max-w-xl text-base leading-relaxed text-white/75 sm:text-lg">
              Mussoorie, Rishikesh, Yamunotri, Kedarnath, Badrinath — Uttarakhand ke har kone tak <span className="text-white">safe, AC aur anubhavi drivers</span> ke saath.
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

          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 1, ease: [0.22, 1, 0.36, 1] }} className="order-3 px-5 lg:order-none lg:col-start-3 lg:px-0">
            <BookingForm id="hero-form" compact />
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.9 }} className="order-2 min-w-0 lg:order-none lg:col-span-4">
            <TaxiRoute active={i} onArrive={arrive} onDepart={depart} />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
