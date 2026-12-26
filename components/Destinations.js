"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, MotionConfig, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowUpRight, CalendarDays, Car, ChevronLeft, ChevronRight, Clock, Pause, Play, Route } from "lucide-react";
import { PLACES, waLink } from "@/lib/site";
import Reveal from "./Reveal";

const START = PLACES.find((p) => p.id === "haridwar");
const GROUPS = [["popular", "Short trips"], ["chardham", "Char Dham Yatra"]];
// kept in group order so the arrow keys follow what is on screen
const LIST = GROUPS.flatMap(([g]) => PLACES.filter((p) => p.group === g));
const TOP = Math.max(...PLACES.map((p) => p.alt));

const EASE = [0.22, 1, 0.36, 1];
const PHOTO_SECONDS = 5;
const PHOTO_SIZES = "(max-width:1024px) 100vw, 60vw";
const src = (id, n) => `/places/${id}-${n}.jpg`;
const metres = (n) => `${Math.round(n).toLocaleString("en-IN")} m`;

// A new destination wipes in from the side it sits on; photos of the same place crossfade.
const photoMotion = {
  enter: ({ dir, wipe }) => wipe
    ? { opacity: 1, clipPath: dir > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }
    : { opacity: 0, clipPath: "inset(0% 0% 0% 0%)" },
  show: { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 0.9, ease: EASE } },
  // stays underneath until the new photo has covered it
  leave: { opacity: 0, transition: { delay: 0.9, duration: 0.1 } },
};

const captionMotion = {
  enter: {},
  show: { transition: { staggerChildren: 0.08 } },
  leave: { opacity: 0, transition: { duration: 0.18 } },
};
const lineMotion = {
  enter: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
};

/** Height gained between Haridwar and the destination. Only the two end altitudes are real data. */
function Climb({ place, reduced }) {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.6 });
  const target = seen ? place.alt : START.alt;
  const alt = useMotionValue(START.alt);
  const label = useTransform(alt, metres);
  const transition = { duration: reduced ? 0 : 1.1, ease: EASE };

  useEffect(() => {
    const run = animate(alt, target, { duration: reduced ? 0 : 1.1, ease: EASE });
    return () => run.stop();
  }, [alt, target, reduced]);

  const y = (a) => 92 - (a / TOP) * 78;
  const line = (a) => `M0 ${y(START.alt)} C45 ${y(START.alt)} 55 ${y(a)} 100 ${y(a)}`;
  const hill = (a) => `${line(a)} L100 100 L0 100 Z`;

  return (
    <div ref={ref}>
      <p className="font-medium">Altitude</p>
      <div className="relative h-24 sm:h-28" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="dest-hill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#d8a94e" stopOpacity=".38" /><stop offset="1" stopColor="#d8a94e" stopOpacity=".06" />
            </linearGradient>
          </defs>
          <motion.path initial={{ d: hill(START.alt) }} animate={{ d: hill(target) }} transition={transition} fill="url(#dest-hill)" />
          <motion.path initial={{ d: line(START.alt) }} animate={{ d: line(target) }} transition={transition} fill="none" stroke="#b88a35" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="absolute left-0 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-gold-deep bg-white" style={{ top: `${y(START.alt)}%` }} />
        <motion.span initial={{ top: `${y(START.alt)}%` }} animate={{ top: `${y(target)}%` }} transition={transition} className="absolute right-0 -mt-2 h-4 w-4 rounded-full border-[3px] border-white bg-gold-deep shadow-md" />
      </div>
      <div className="mt-3 flex items-end justify-between gap-6">
        <p className="text-sm text-ink/65">{START.name}<span className="block font-display text-xl tabular-nums text-ink">{metres(START.alt)}</span></p>
        <p className="text-right text-sm text-ink/65">
          {place.spot}
          <motion.span aria-hidden="true" className="block font-display text-xl tabular-nums text-ink">{label}</motion.span>
          <span className="sr-only">{metres(place.alt)}</span>
        </p>
      </div>
    </div>
  );
}

export default function Destinations() {
  const [{ active, photo, dir, wipe }, setView] = useState({ active: 0, photo: 1, dir: 1, wipe: false });
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [upNext, setUpNext] = useState(null); // destination being pointed at, its photo loads early
  const reduced = useReducedMotion();
  const rail = useRef(null);
  const tabs = useRef([]);
  const stage = useRef(null);
  const visible = useInView(stage, { amount: 0.3 });

  const p = LIST[active];
  const nextPhoto = (photo % p.photos) + 1;
  const running = playing && visible && !hovered && !focused;

  const select = (k) => setView((v) => (k === v.active ? v : { active: k, photo: 1, dir: k > v.active ? 1 : -1, wipe: !reduced }));
  const showPhoto = (n) => setView((v) => ({ ...v, photo: n, wipe: false }));
  const step = (by) => setView((v) => {
    const total = LIST[v.active].photos;
    return { ...v, photo: ((v.photo - 1 + by + total) % total) + 1, wipe: false };
  });

  // Phones: keep the chosen chip centred. Moves only the rail, never the page.
  useEffect(() => {
    const r = rail.current, t = tabs.current[active];
    if (!r || !t || r.scrollWidth <= r.clientWidth) return;
    const a = r.getBoundingClientRect(), b = t.getBoundingClientRect();
    r.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const onKeyDown = (e) => {
    const n = LIST.length;
    const to = {
      ArrowDown: (active + 1) % n, ArrowRight: (active + 1) % n,
      ArrowUp: (active - 1 + n) % n, ArrowLeft: (active - 1 + n) % n,
      Home: 0, End: n - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    select(to);
    tabs.current[to]?.focus({ preventScroll: window.innerWidth < 1024 });
  };

  const onPanEnd = (_, { offset }) => {
    if (Math.abs(offset.x) > 45 && Math.abs(offset.x) > Math.abs(offset.y)) step(offset.x < 0 ? 1 : -1);
  };

  const early = [[p.id, nextPhoto]];
  if (upNext && upNext !== p.id) early.push([upNext, 1]);

  return (
    <MotionConfig reducedMotion="user">
      <section id="destinations" className="relative bg-ivory py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Destinations</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Har rasta, ek <span className="italic text-gold-deep">yaadgaar</span> safar</h2>
            <p className="mt-5 text-lg text-ink/70">Haridwar se shuru hone wale {LIST.length} sabse popular routes. Ek destination chuniye aur dekhiye distance, time aur best season.</p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:mt-14 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[350px_minmax(0,1fr)]">
            {/* selector: swipeable chips on phones, a list on desktop */}
            <div
              ref={rail} role="tablist" aria-label="Destinations" onKeyDown={onKeyDown}
              className="no-scrollbar -mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 py-1 lg:mx-0 lg:flex-col lg:gap-1 lg:self-start lg:overflow-visible lg:p-0"
            >
              {LIST.map((d, k) => {
                const on = k === active;
                const heading = d.group !== LIST[k - 1]?.group && GROUPS.find(([g]) => g === d.group)[1];
                return (
                  <div key={d.id} role="presentation" className="flex-none">
                    {heading && <p role="presentation" className={`hidden px-3 pb-2 text-sm font-medium text-ink/65 lg:block ${k ? "pt-6" : ""}`}>{heading}</p>}
                    <button
                      ref={(el) => { tabs.current[k] = el; }}
                      type="button" role="tab" id={`dest-tab-${d.id}`} aria-controls="dest-panel" aria-selected={on} tabIndex={on ? 0 : -1}
                      onClick={() => select(k)} onPointerEnter={() => setUpNext(d.id)} onFocus={() => setUpNext(d.id)}
                      className={`group relative flex w-full items-center gap-3 rounded-full border py-1.5 pl-1.5 pr-5 text-left transition-colors duration-300 lg:gap-4 lg:rounded-2xl lg:border-transparent lg:p-3 ${on ? "border-ink bg-ink text-white lg:bg-transparent lg:text-ink" : "border-ink/15 bg-white text-ink lg:bg-transparent lg:hover:bg-sand/70"}`}
                    >
                      {on && <motion.span layoutId="dest-active" transition={{ type: "spring", stiffness: 380, damping: 36 }} className="absolute inset-0 hidden rounded-2xl bg-white shadow-lg shadow-ink/10 lg:block" />}
                      <span className="relative h-9 w-9 flex-none overflow-hidden rounded-full lg:h-14 lg:w-14 lg:rounded-xl">
                        <Image src={src(d.id, 1)} alt="" fill sizes="112px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                      </span>
                      <span className="relative min-w-0 flex-1">
                        <span className="block whitespace-nowrap font-display text-lg lg:text-xl">{d.name}</span>
                        <span className="hidden text-sm text-ink/65 lg:block">{d.km} · {d.time}</span>
                      </span>
                      <ChevronRight size={18} aria-hidden="true" className={`relative hidden flex-none text-gold-deep transition duration-300 lg:block ${on ? "" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div id="dest-panel" role="tabpanel" aria-labelledby={`dest-tab-${p.id}`} className="min-w-0">
              {/* photos */}
              <motion.div
                ref={stage} onPanEnd={onPanEnd} style={{ touchAction: "pan-y" }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)} onPointerLeave={() => setHovered(false)}
                onFocus={(e) => setFocused(e.target.matches(":focus-visible"))} onBlur={() => setFocused(false)}
                className="relative aspect-[4/5] select-none overflow-hidden rounded-3xl bg-ink shadow-2xl shadow-ink/20 sm:aspect-[16/10]"
              >
                {early.map(([id, n]) => (
                  <Image key={`early-${id}-${n}`} src={src(id, n)} alt="" fill sizes={PHOTO_SIZES} className="object-cover opacity-0" />
                ))}
                <AnimatePresence initial={false} custom={{ dir, wipe }}>
                  <motion.div key={`${p.id}-${photo}`} custom={{ dir, wipe }} variants={photoMotion} initial="enter" animate="show" exit="leave" className="absolute inset-0">
                    <motion.div initial={{ scale: 1.1 }} animate={{ scale: 1 }} transition={{ duration: PHOTO_SECONDS + 1, ease: "easeOut" }} className="absolute inset-0">
                      <Image src={src(p.id, photo)} alt={`${p.name}, photo ${photo} of ${p.photos}`} fill sizes={PHOTO_SIZES} draggable={false} className="object-cover" />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/45 via-40% to-ink/10 to-75%" />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 sm:p-9 sm:pr-40">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={p.id} variants={captionMotion} initial="enter" animate="show" exit="leave" className="text-white">
                      <motion.p variants={lineMotion} className="text-sm font-medium text-gold">{p.gate}</motion.p>
                      <motion.h3 variants={lineMotion} className="mt-1 font-display text-4xl font-medium sm:text-6xl">{p.name}</motion.h3>
                      <motion.p variants={lineMotion} className="mt-3 max-w-xl text-white/85 sm:text-lg">{p.blurb}</motion.p>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-6">
                  <div className="flex gap-2">
                    {Array.from({ length: p.photos }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n} type="button" onClick={() => showPhoto(n)} aria-label={`${p.name} photo ${n}`} aria-current={photo === n ? "true" : undefined}
                        className={`relative h-12 w-12 overflow-hidden rounded-lg border-2 transition duration-300 sm:h-14 sm:w-14 ${photo === n ? "border-gold" : "border-white/50 opacity-80 hover:opacity-100"}`}
                      >
                        <Image src={src(p.id, n)} alt="" fill sizes="112px" draggable={false} className="object-cover" />
                        {/* This bar is the slideshow timer, so pausing it pauses the photos. It never runs under reduced motion. */}
                        {photo === n && (
                          <span
                            key={p.id} onAnimationEnd={() => step(1)} className="progress-bar absolute inset-x-0 bottom-0 h-1 bg-gold"
                            style={{ animationDuration: `${PHOTO_SECONDS}s`, animationPlayState: running ? "running" : "paused" }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                  <button type="button" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause photos" : "Play photos"} className="grid h-11 w-11 flex-none place-items-center rounded-full bg-ink/55 text-white transition hover:bg-white hover:text-ink motion-reduce:hidden">
                    {playing ? <Pause size={17} /> : <Play size={17} className="translate-x-px" />}
                  </button>
                </div>

                <div className="absolute bottom-9 right-9 hidden gap-2 sm:flex">
                  {[[-1, ChevronLeft, "Previous photo"], [1, ChevronRight, "Next photo"]].map(([by, Icon, label]) => (
                    <button key={label} type="button" onClick={() => step(by)} aria-label={label} className="grid h-12 w-12 place-items-center rounded-full bg-white text-ink transition hover:bg-gold active:scale-95">
                      <Icon size={22} />
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* trip facts */}
              <div className="mt-5 rounded-3xl border border-ink/10 bg-white p-5 sm:p-8">
                <div className="grid gap-8 md:grid-cols-2 md:gap-10">
                  <Climb place={p} reduced={reduced} />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.dl key={p.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="grid content-center gap-4">
                      {[[Route, "Distance", p.km], [Clock, "Drive time", p.time], [CalendarDays, "Best season", p.season], [Car, "Road access", p.road]].map(([Icon, l, v]) => (
                        <div key={l} className="grid grid-cols-[20px_6.5rem_1fr] items-start gap-3">
                          <Icon size={20} aria-hidden="true" className="mt-0.5 text-gold-deep" strokeWidth={1.7} />
                          <dt className="text-ink/65">{l}</dt>
                          <dd className="font-medium">{v}</dd>
                        </div>
                      ))}
                    </motion.dl>
                  </AnimatePresence>
                </div>
                <div className="mt-7 flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row">
                  <a href={waLink(`Hello, mujhe Haridwar se ${p.name} ke liye taxi chahiye.`)} target="_blank" rel="noopener" className="sweep group flex flex-1 items-center justify-center gap-2 rounded-2xl bg-ink px-6 py-4 font-semibold text-white transition hover:bg-night active:scale-[.98]">
                    Get quote on WhatsApp <ArrowUpRight size={18} className="flex-none text-gold transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                  <Link href={`/taxi/haridwar-to-${p.id}-taxi`} aria-label={`Route details: Haridwar to ${p.name} taxi`} className="grid place-items-center rounded-2xl border border-ink/20 px-7 py-4 font-semibold text-ink transition hover:border-ink active:scale-[.98]">Route details</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
