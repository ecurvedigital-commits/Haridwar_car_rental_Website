"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, MotionConfig, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight, BedDouble, CalendarClock, Check, Clock, Footprints, Pause, Play, Route } from "lucide-react";
import { FLEET, waLink } from "@/lib/site";
import { PACKAGES, STAYS } from "@/lib/packages";
import Reveal from "./Reveal";
import Vehicle, { scaleOf } from "./fleet/Vehicle";
import RouteMap, { legSeconds } from "./packages/RouteMap";

const EASE = [0.22, 1, 0.36, 1];
const READ_MS = 1800; // pause at the end of each day before driving on

const dayLabel = (p, i) => p.plan[i].label ?? `${p.unit} ${i + 1}`;

/** Night halts in order, e.g. [["Barkot", 2], ["Uttarkashi", 2]]. A town visited again later is added to its first entry. */
const nightsOf = (p) => [...p.plan.reduce((m, d) => (d.night ? m.set(d.night, (m.get(d.night) ?? 0) + 1) : m), new Map())];

const Choice = ({ on, onClick, children, className = "" }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`relative rounded-2xl border-2 p-4 text-left transition duration-300 active:scale-[.98] ${on ? "border-gold-deep bg-ivory" : "border-ink/10 hover:border-ink/30"} ${className}`}>
    {on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 22 }} className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-gold-deep text-white"><Check size={13} strokeWidth={3} /></motion.span>}
    {children}
  </button>
);

export default function Packages() {
  const [index, setIndex] = useState(0);
  const [day, setDay] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [stay, setStay] = useState("Standard");
  const [taxi, setTaxi] = useState(PACKAGES[0].taxi);
  const reduced = useReducedMotion();
  const map = useRef(null);
  const rail = useRef(null);
  const seen = useInView(map, { amount: 0.5 });

  const p = PACKAGES[index];
  const today = p.plan[day];
  const nights = nightsOf(p);
  const total = nights.reduce((n, [, k]) => n + k, 0);
  const last = day === p.plan.length - 1;

  const open = (k) => { setIndex(k); setDay(0); setTaxi(PACKAGES[k].taxi); setPlaying(true); };
  const pickDay = (k) => { setPlaying(false); setDay(k); };
  const togglePlay = () => { if (!playing && last) setDay(0); setPlaying(!playing); };

  // the taxi drives the whole plan once, then waits
  useEffect(() => {
    if (!playing || !seen || reduced) return;
    const t = setTimeout(() => (last ? setPlaying(false) : setDay(day + 1)), legSeconds(false) * 1000 + READ_MS);
    return () => clearTimeout(t);
  }, [playing, seen, reduced, day, last, index]);

  // Phones: keep the chosen package in view. Moves only the rail, never the page.
  useEffect(() => {
    const r = rail.current, c = r?.children[index];
    if (!c || r.scrollWidth <= r.clientWidth) return;
    const a = r.getBoundingClientRect(), b = c.getBoundingClientRect();
    r.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: reduced ? "auto" : "smooth" });
  }, [index, reduced]);

  const hotelLine = !total ? "" : stay === "Sirf taxi" ? "\nHotel: nahi chahiye, sirf taxi" : `\nHotel: ${stay}, ${total} raat (${nights.map(([t, k]) => `${t} ${k}`).join(", ")})`;
  const message = `Hello, mujhe "${p.title}" package ka rate chahiye.\nTaxi: ${taxi}${hotelLine}`;

  return (
    <MotionConfig reducedMotion="user">
      <section id="packages" className="bg-ivory py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Tour Packages</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Popular <span className="italic text-gold-deep">taxi packages</span></h2>
            <p className="mt-5 text-lg text-ink/70">Package chuniye aur dekhiye poora plan: route, raat kahan rukna hai, hotel aur taxi.</p>
          </Reveal>

          {/* choose a package */}
          <div ref={rail} role="group" aria-label="Choose a package" className="no-scrollbar -mx-5 mt-10 flex gap-3 overflow-x-auto px-5 py-2 lg:mx-0 lg:mt-14 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
            {PACKAGES.map((v, k) => {
              const on = k === index;
              return (
                <motion.button
                  key={v.id} type="button" aria-pressed={on} onClick={() => k !== index && open(k)}
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: k * 0.07, duration: 0.7, ease: EASE }}
                  className="group relative h-52 w-40 flex-none overflow-hidden rounded-2xl bg-ink text-left text-white lg:h-60 lg:w-auto"
                >
                  <Image src={v.cover} alt="" fill sizes="(max-width:1024px) 320px, 400px" className={`object-cover transition-transform duration-700 ${on ? "scale-110" : "group-hover:scale-105"}`} />
                  <span className={`absolute inset-0 bg-gradient-to-t from-ink via-ink/55 via-45% to-ink/5 transition-opacity duration-500 ${on ? "" : "opacity-90"}`} />
                  <span className="absolute left-3 top-3 rounded-full bg-ink/75 px-2.5 py-1 text-xs font-medium">{v.tag}</span>
                  <span className="absolute inset-x-0 bottom-0 p-4">
                    <span className="block font-display text-lg leading-tight">{v.title}</span>
                    <span className="mt-1.5 block text-sm text-gold">{v.days}</span>
                  </span>
                  {on && <motion.span layoutId="package-active" transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute inset-0 rounded-2xl border-4 border-gold" />}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-4 rounded-3xl border border-ink/10 bg-white p-4 shadow-xl shadow-ink/5 sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                  <div className="max-w-2xl">
                    <h3 className="font-display text-3xl font-medium sm:text-4xl">{p.title}</h3>
                    <p className="mt-2 text-ink/70">{p.about}</p>
                  </div>
                  <p className="flex flex-none flex-wrap gap-x-5 gap-y-2 font-medium">
                    <span className="flex items-center gap-2"><CalendarClock size={18} className="text-gold-deep" /> {p.days}</span>
                    <span className="flex items-center gap-2"><BedDouble size={18} className="text-gold-deep" /> {total ? `${total} raat stay` : "Raat rukna nahi"}</span>
                  </p>
                </div>

                <div className="mt-6 grid gap-5 lg:grid-cols-2 lg:gap-8">
                  {/* map stays in sight while the days scroll */}
                  <div className="max-lg:contents">
                    <div className="sticky top-16 z-10 lg:top-24">
                      <div ref={map} className="relative h-60 overflow-hidden rounded-2xl bg-night sm:h-80 lg:h-[380px]">
                        <RouteMap pkg={p} day={day} reduced={reduced} />
                        <button type="button" onClick={togglePlay} aria-label={playing ? "Pause route" : "Play route"} className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-gold text-ink transition hover:bg-white motion-reduce:hidden">
                          {playing ? <Pause size={17} /> : <Play size={17} className="translate-x-px" />}
                        </button>
                      </div>
                      <div className="relative mt-4 hidden h-52 overflow-hidden rounded-2xl bg-night lg:block">
                        <AnimatePresence initial={false}>
                          <motion.div key={today.photo} initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EASE }} className="absolute inset-0">
                            <Image src={today.photo} alt={today.title} fill sizes="600px" className="object-cover" />
                          </motion.div>
                        </AnimatePresence>
                        <p className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-5 pt-12 font-medium text-white">{dayLabel(p, day)}: {today.title}</p>
                      </div>
                    </div>
                  </div>

                  {/* full plan, always readable */}
                  <ol aria-label={`${p.title} plan`}>
                    {p.plan.map((d, k) => {
                      const on = k === day;
                      return (
                        <motion.li key={d.title} initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: Math.min(k, 4) * 0.06, ease: EASE }} className="relative">
                          {k < p.plan.length - 1 && !p.options && <span aria-hidden="true" className="absolute bottom-0 left-[1.45rem] top-12 w-0.5 bg-ink/10"><motion.span initial={false} animate={{ scaleY: k < day ? 1 : 0 }} transition={{ duration: 0.6 }} className="block h-full origin-top bg-gold-deep" /></span>}
                          <button type="button" aria-current={on ? "step" : undefined} onClick={() => pickDay(k)} className="relative grid w-full grid-cols-[1.5rem_1fr] gap-4 rounded-2xl p-3 text-left transition-colors hover:bg-ivory">
                            {on && <motion.span layoutId="package-day" transition={{ type: "spring", stiffness: 340, damping: 36 }} className="absolute inset-0 rounded-2xl bg-sand/70" />}
                            <span className="relative mt-0.5 grid h-6 w-6 place-items-center">
                              <span className={`h-3.5 w-3.5 rounded-full border-[3px] transition duration-500 ${on ? "scale-125 border-gold-deep bg-white" : k < day && !p.options ? "border-gold-deep bg-gold-deep" : "border-ink/25 bg-white"}`} />
                            </span>
                            <span className="relative min-w-0">
                              <span className="block"><span className="mr-2 text-sm font-medium text-[#80601f]">{dayLabel(p, k)}</span><span className="font-display text-lg">{d.title}</span></span>
                              <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/70">
                                <span className="flex items-center gap-1.5"><Route size={14} className="flex-none" /> {d.drive}</span>
                                <span className="flex items-center gap-1.5"><Clock size={14} className="flex-none" /> {d.time}</span>
                                {d.walk && <span className="flex items-center gap-1.5"><Footprints size={14} className="flex-none" /> Paidal yatra</span>}
                              </span>
                              <span className="mt-1.5 block text-[15px] leading-relaxed text-ink/80">{d.text}</span>
                              {d.night && <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-forest px-3 py-1 text-sm text-white"><BedDouble size={14} className="text-gold" /> Raat: {d.night}{d.hotel ? `, ${d.hotel}` : ""}</span>}
                            </span>
                          </button>
                        </motion.li>
                      );
                    })}
                  </ol>
                </div>

                <div className={`mt-8 grid gap-8 border-t border-ink/10 pt-8 ${total ? "lg:grid-cols-2" : ""}`}>
                  {total > 0 && (
                    <div role="group" aria-label="Stay and hotel">
                      <h4 className="font-display text-2xl">Stay aur hotel</h4>
                      <p className="mt-1 text-ink/70">{nights.map(([t, k]) => `${t} ${k} raat`).join(", ")}</p>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        {STAYS.map((s) => (
                          <Choice key={s.name} on={stay === s.name} onClick={() => setStay(s.name)}>
                            <span className="block pr-6 font-medium">{s.name}</span><span className="mt-1 block text-sm text-ink/70">{s.text}</span>
                          </Choice>
                        ))}
                      </div>
                      {nights.some(([t]) => t === "Kedarnath") && <p className="mt-3 text-sm text-ink/70">Kedarnath mein suvidha seemit hai: guest house, dharamshala ya tent.</p>}
                    </div>
                  )}
                  <div role="group" aria-label="Taxi">
                    <h4 className="font-display text-2xl">Taxi</h4>
                    <p className="mt-1 text-ink/70">Is package ke liye hamari salah: {p.taxi}</p>
                    <div className={`mt-4 grid grid-cols-2 gap-3 ${total ? "" : "lg:grid-cols-4"}`}>
                      {FLEET.map((f) => (
                        <Choice key={f.name} on={taxi === f.name} onClick={() => setTaxi(f.name)}>
                          <span className="flex h-11 items-end"><span className="block max-w-[100px]" style={{ width: `${scaleOf(f.name) * 80}%` }}><Vehicle name={f.name} /></span></span>
                          <span className="mt-2 block font-medium leading-tight">{f.name}</span><span className="block text-sm text-ink/70">{f.seats} seats</span>
                        </Choice>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col items-stretch justify-between gap-5 rounded-2xl bg-ink p-5 text-white sm:p-6 md:flex-row md:items-center">
                  <div>
                    <p className="text-lg font-medium">{p.title}, {taxi}{total ? (stay === "Sirf taxi" ? ", sirf taxi" : `, ${stay} hotel`) : ""}</p>
                    <p className="mt-1 text-sm text-white/75">Rate {total ? "date, gaadi aur hotel" : "date aur gaadi"} ke hisaab se milega. Mausam aur road ke anusaar plan badal sakta hai.</p>
                  </div>
                  <a href={waLink(message)} target="_blank" rel="noopener" className="sweep group flex flex-none items-center justify-center gap-2 rounded-xl bg-gold px-7 py-4 font-semibold text-ink transition hover:bg-[#e6bd69] active:scale-[.98]">
                    WhatsApp par rate pucho <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
