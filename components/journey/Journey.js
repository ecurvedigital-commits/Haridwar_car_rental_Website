"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence, motion, useMotionValue, useMotionValueEvent, useScroll,
  useSpring, useTransform, useVelocity,
} from "framer-motion";
import { Phone, Play, Pause, MapPin, Clock, CalendarDays, ChevronsDown } from "lucide-react";
import Taxi from "./Taxi";
import Scene from "./Scene";
import { WAYPOINTS, legKey } from "./waypoints";
import { FAR, MID, PINES, NEAR, POSTS, GRASS, TRAFFIC } from "./tiles";
import { PLACES, SITE, waLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/Icons";
import { trackCall, trackWhatsApp } from "@/lib/track";

const STOPS = [...PLACES].sort((a, b) => a.x - b.x);
const N = STOPS.length;
const DWELL = 80;   // svh of scroll spent parked at a destination
const TRAVEL = 95;  // svh of scroll spent driving between destinations
const DIST = 3200;  // world px travelled per leg
const TOTAL = N * DWELL + (N - 1) * TRAVEL;

// every roadside sight, placed in world-px along the route
const SIGHTS = STOPS.slice(0, -1).flatMap((st, i) => {
  const list = WAYPOINTS[legKey(st.id, STOPS[i + 1].id)] || [];
  return list.map((w, k) => ({ ...w, id: `${i}-${k}`, leg: i, x: i * DIST + (0.12 + (0.76 * (k + 0.5)) / list.length) * DIST }));
});

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Map scroll position (in svh) -> world state. */
function evalAt(u) {
  let cursor = 0;
  for (let i = 0; i < N; i++) {
    // dwell at stop i
    if (u <= cursor + DWELL || i === N - 1) {
      const t = clamp((u - cursor) / DWELL);
      const rIn = i === 0 ? 1 : smooth(0.1, 0.38, t);
      const rOut = i === N - 1 ? 1 : 1 - smooth(0.74, 0.96, t);
      return { offset: i * DIST, reveal: rIn * rOut, stop: i, route: i, travelling: false };
    }
    cursor += DWELL;
    // travel i -> i+1
    if (u <= cursor + TRAVEL) {
      const t = clamp((u - cursor) / TRAVEL);
      return { offset: i * DIST + easeInOut(t) * DIST, reveal: 0, stop: i + 1, route: i + t, travelling: true };
    }
    cursor += TRAVEL;
  }
}
const dwellCenterU = (i) => i * (DWELL + TRAVEL) + DWELL * 0.55;

const wrap = (v, p) => -(((v % p) + p) % p);

function Layer({ img, offset, f, height, bottom, z, pitch = 1600, size, opacity = 1 }) {
  const x = useTransform(offset, (v) => wrap(v * f, pitch));
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute left-0 will-change-transform"
      style={{
        width: `calc(100% + ${pitch}px)`, height, bottom, zIndex: z, opacity, x,
        backgroundImage: img, backgroundRepeat: "repeat-x", backgroundSize: size || `${pitch}px 100%`, backgroundPosition: "left bottom",
      }}
    />
  );
}

function PhotoShow({ place, active }) {
  const [tick, setTick] = useState(0);
  useEffect(() => { setTick(0); }, [place.id]);
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => setTick((v) => v + 1), 3200);
    return () => clearInterval(t);
  }, [active, place.id]);
  const src = (k) => `/places/${place.id}-${(k % place.photos) + 1}.jpg`;
  return (
    <div className="absolute inset-0">
      <AnimatePresence initial={false}>
        <motion.div
          key={`${place.id}-${tick}`}
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1.18, transition: { opacity: { duration: 1.1 }, scale: { duration: 9, ease: "linear" } } }}
          exit={{ opacity: 0, transition: { duration: 1.1 } }}
          className="absolute inset-0"
        >
          <Image src={src(tick)} alt={`${place.name} — ${place.gate}`} fill sizes="100vw" quality={75} priority={tick === 0} className="object-cover" />
        </motion.div>
      </AnimatePresence>
      {/* silently warm up the next photo */}
      <Image src={src(tick + 1)} alt="" width={16} height={16} sizes="100vw" loading="eager" className="pointer-events-none absolute h-px w-px opacity-0" aria-hidden />
    </div>
  );
}

export default function Journey() {
  const boxRef = useRef(null);
  const [stop, setStop] = useState(0);
  const [revealed, setRevealed] = useState(true);
  const [started, setStarted] = useState(false);
  const [auto, setAuto] = useState(false);
  const [passing, setPassing] = useState(null);
  // phones / weak devices: fewer layers, no traffic, no streaks, fewer clouds
  const [lite, setLite] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    const upd = () => setLite(mq.matches || weak);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);

  const target = useMotionValue(0);
  const revealT = useMotionValue(1);
  const routeT = useMotionValue(0);

  const offset = useSpring(target, { stiffness: 55, damping: 20, mass: 0.9 });
  const reveal = useSpring(revealT, { stiffness: 70, damping: 22 });
  const route = useSpring(routeT, { stiffness: 60, damping: 20 });

  const vel = useVelocity(offset);
  const acc = useVelocity(vel);
  const speed = useTransform(vel, (v) => clamp(Math.abs(v) / 2400));
  const brakeRaw = useTransform([acc, speed], ([a, s]) => clamp(Math.max(-a / 9000, s < 0.05 ? 0.7 : 0.1)));
  const brake = useSpring(brakeRaw, { stiffness: 140, damping: 18 });
  const blur = useTransform(speed, (s) => clamp((s - 0.3) * 1.7));
  const wheel = useTransform(offset, (v) => v * 0.62);
  const pitchRaw = useTransform(acc, (a) => clamp(-a / 14000, -1, 1) * 1.8);
  const pitch = useSpring(pitchRaw, { stiffness: 120, damping: 14 });
  const beam = useMotionValue(0.16);
  const kmh = useTransform(speed, (s) => Math.round(s * 78));
  const dustO = useTransform(speed, (s) => clamp(s * 1.3) * 0.8);
  const streakO = useTransform(speed, (s) => clamp((s - 0.25) * 1.2) * 0.55);
  const streakX = useTransform(offset, (v) => wrap(v * 2.6, 1000));
  const trafficO = useTransform(speed, (s) => clamp(s * 5));
  const dashX = useTransform(offset, (v) => wrap(v, 140));
  const circle = useTransform(reveal, (r) => `circle(${(clamp(r) * 160).toFixed(1)}% at 24% 86%)`);
  const photoO = useTransform(reveal, (r) => clamp(r * 4));
  const routeW = useTransform(route, (r) => `${(clamp(r / (N - 1)) * 100).toFixed(2)}%`);
  const routeL = useTransform(route, (r) => `${(clamp(r / (N - 1)) * 100).toFixed(2)}%`);

  const sightsO = useTransform(reveal, (r) => 1 - clamp(r * 1.6));
  const sightsX = useTransform(offset, (v) => `${(-v).toFixed(1)}px`);
  useMotionValueEvent(offset, "change", (v) => {
    let hit = null, best = 1e9;
    for (const w of SIGHTS) { const d = Math.abs(w.x - v); if (d < (w.photo ? 620 : 170) && d < best) { best = d; hit = w; } }
    setPassing((cur) => ((cur && cur.id) === (hit && hit.id) ? cur : hit || null));
  });

  const { scrollYProgress } = useScroll({ target: boxRef, offset: ["start start", "end end"] });

  const apply = useCallback((p) => {
    const s = evalAt(clamp(p) * TOTAL);
    target.set(s.offset);
    revealT.set(s.reveal);
    routeT.set(s.route);
    setStop((v) => (v === s.stop ? v : s.stop));
    setRevealed(s.reveal > 0.55);
    setStarted(p > 0.012);
  }, [target, revealT, routeT]);

  useMotionValueEvent(scrollYProgress, "change", apply);
  useEffect(() => { apply(scrollYProgress.get()); }, [apply, scrollYProgress]);

  /* ---------- auto drive ---------- */
  const autoRef = useRef(false);
  useEffect(() => { autoRef.current = auto; }, [auto]);
  useEffect(() => {
    if (!auto) return;
    const box = boxRef.current;
    let raf, last = performance.now();
    let pos = window.scrollY;
    const startTop = () => box.getBoundingClientRect().top + window.scrollY;
    if (pos < startTop() - window.innerHeight * 0.5) { pos = startTop(); window.scrollTo({ top: pos, behavior: "instant" }); }
    const halt = () => setAuto(false);
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const vh = window.innerHeight / 100;
      const max = startTop() + TOTAL * vh;
      const parked = revealT.get() > 0.85;
      pos += (parked ? 46 : 430) * dt;
      if (pos >= max) { window.scrollTo({ top: max, behavior: "instant" }); setAuto(false); return; }
      window.scrollTo({ top: pos, behavior: "instant" });
      raf = requestAnimationFrame(tick);
    };
    const opts = { passive: true };
    window.addEventListener("wheel", halt, opts);
    window.addEventListener("touchstart", halt, opts);
    window.addEventListener("keydown", halt);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("wheel", halt);
      window.removeEventListener("touchstart", halt);
      window.removeEventListener("keydown", halt);
    };
  }, [auto, revealT]);

  const goTo = (i) => {
    setAuto(false);
    const box = boxRef.current;
    const vh = window.innerHeight / 100;
    window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY + dwellCenterU(i) * vh, behavior: "smooth" });
  };

  const place = STOPS[stop];
  const travelling = !revealed;

  return (
    <section id="journey" ref={boxRef} style={{ height: `${TOTAL + 100}svh` }} className="relative bg-ink" aria-label="Taxi journey across Uttarakhand">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* ---------- sky ---------- */}
        <AnimatePresence initial={false}>
          <motion.div
            key={place.id}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.6 }}
            className="absolute inset-0"
            style={{ background: `linear-gradient(180deg, ${place.sky[0]} 0%, ${place.sky[1]} 62%, #f6efe0 100%)` }}
          />
        </AnimatePresence>
        <div className="sun pointer-events-none absolute right-[12%] top-[14%] h-40 w-40 rounded-full" />
        {[["8%", "10%", 0.9, 70], ["30%", "22%", 0.6, 95], ["62%", "8%", 1.1, 80], ["80%", "26%", 0.7, 110]].slice(0, lite ? 2 : 4).map(([l, t, s, d], i) => (
          <div key={i} className="cloud pointer-events-none absolute" style={{ left: l, top: t, "--s": s, "--d": `${d}s`, animationDelay: `${-i * 21}s` }} />
        ))}
        {!lite && <><div className="bird pointer-events-none absolute left-0 top-[18%]" style={{ animationDelay: "-4s" }} />
        <div className="bird pointer-events-none absolute left-0 top-[27%]" style={{ animationDelay: "-13s", scale: ".7" }} /></>}

        {/* ---------- parallax scenery ---------- */}
        <Layer img={FAR} offset={offset} f={0.05} height="58svh" bottom="calc(var(--road) + 6svh)" z={1} />
        <Layer img={MID} offset={offset} f={0.12} height="46svh" bottom="calc(var(--road) + 3svh)" z={2} />
        <Layer img={PINES} offset={offset} f={0.28} height="40svh" bottom="calc(var(--road) + 1svh)" z={4} />
        {!lite && <Layer img={NEAR} offset={offset} f={0.6} height="34svh" bottom="calc(var(--road) - 3svh)" z={5} />}
        <div className="pointer-events-none absolute inset-x-0 z-[6]" style={{ bottom: "var(--road)", height: "24svh", background: "linear-gradient(0deg, rgba(255,255,255,.22), transparent)" }} />

        {/* ---------- real photo of the sight you are passing: fills the whole backdrop ---------- */}
        <AnimatePresence>
          {passing && passing.photo && !revealed && (
            <motion.div key={passing.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }} className="pointer-events-none absolute inset-x-0 top-0 z-[3] overflow-hidden" style={{ bottom: "calc(var(--road) + 6svh)" }}>
              <motion.div initial={{ scale: 1.03 }} animate={{ scale: 1.14 }} transition={{ duration: 9, ease: "linear" }} className="absolute inset-0">
                <Image src={passing.photo} alt={passing.name} fill sizes="100vw" quality={75} priority className="object-cover" />
              </motion.div>
              <div className="absolute inset-0 bg-gradient-to-b from-ink/55 via-ink/5 to-ink/30" />
              <div className="absolute inset-0 bg-gradient-to-r from-ink/45 via-transparent to-transparent" />
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8 }} className="absolute left-5 top-[150px] max-w-[60%] text-white sm:left-10 sm:top-[170px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">Raste mein · {passing.tag}</p>
                <p className="mt-1 font-display text-4xl leading-none sm:text-6xl">{passing.name}</p>
                <p className="mt-2 max-w-sm text-sm text-white/80 sm:text-base">{passing.note}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* warm the next photos so they appear instantly */}
        <div className="hidden" aria-hidden>
          {SIGHTS.filter((w) => w.photo && (w.leg === stop - 1 || (!lite && w.leg === stop))).map((w) => (
            <Image key={w.id} src={w.photo} alt="" width={1600} height={900} sizes="100vw" quality={75} loading="eager" />
          ))}
        </div>

        {/* ---------- destination film ---------- */}
        <motion.div className="absolute inset-0 z-10" style={{ clipPath: circle, WebkitClipPath: circle, opacity: photoO }}>
          <PhotoShow place={place} active={revealed} />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/35 to-ink/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-ink/50" />
          
        </motion.div>

        {/* ---------- roadside sights (scroll with the road) ---------- */}
        <motion.div className="pointer-events-none absolute left-0 z-[14]" style={{ bottom: "calc(var(--road) + 4px)", x: sightsX, opacity: sightsO }}>
          {SIGHTS.map((w) => (
            <div key={w.id} className="absolute bottom-0 w-[170px] -translate-x-1/2 sm:w-[250px]" style={{ left: `calc(${w.x}px + 26vw)` }}>
              <div className="overflow-hidden rounded-xl border-2 border-white/90 bg-white shadow-[0_14px_30px_rgba(0,0,0,.35)]">
                <div className="relative h-[100px] sm:h-[140px]">{w.photo ? <Image src={w.photo} alt={w.name} fill sizes="260px" quality={75} className="object-cover" /> : <Scene kind={w.kind} id={w.id} />}</div>
                <div className="bg-[#0f5132] px-2.5 py-1.5 text-white">
                  <p className="truncate text-[11px] font-semibold leading-tight sm:text-[13px]">{w.name}</p>
                  <p className="text-[9px] uppercase tracking-wider text-white/70 sm:text-[10px]">{w.tag}</p>
                </div>
              </div>
              <div className="mx-auto h-[26px] w-[5px] bg-gradient-to-b from-zinc-300 to-zinc-500" />
            </div>
          ))}
        </motion.div>

        {/* ---------- road ---------- */}
        <Layer img={POSTS} offset={offset} f={1} height="80px" bottom="var(--road)" z={14} size="1600px 80px" />
        <div className="absolute inset-x-0 bottom-0 z-[15]" style={{ height: "var(--road)", background: "linear-gradient(180deg,#3a3f46 0%,#262a30 18%,#1b1e23 100%)" }}>
          <div className="absolute inset-x-0 top-0 h-[5px] bg-gradient-to-b from-white/80 to-white/20" />
          <div className="absolute inset-x-0 top-[5px] h-[2px] bg-black/50" />
          <motion.div
            className="absolute left-0 top-[52%] h-[6px] opacity-90 will-change-transform"
            style={{ width: "calc(100% + 140px)", x: dashX, backgroundImage: "repeating-linear-gradient(90deg,#f6d77a 0 70px,transparent 70px 140px)" }}
          />
          <div className="absolute inset-x-0 bottom-0 h-[5px] bg-white/25" />
          <div className="absolute inset-0 opacity-30 mix-blend-overlay" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "7px 7px" }} />
        </div>

        {!lite && <Layer img={TRAFFIC} offset={offset} f={2.5} height="calc(var(--road) * 0.34)" bottom="calc(var(--road) * 0.6)" z={16} size="1600px 100%" opacity={trafficO} />}

        {/* speed streaks */}
        {!lite && <motion.div className="pointer-events-none absolute left-0 z-[16] will-change-transform" style={{ top: "38%", height: "34%", width: "calc(100% + 1000px)", x: streakX, opacity: streakO, backgroundImage: "linear-gradient(90deg,transparent,rgba(255,255,255,.8),transparent),linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent),linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent)", backgroundSize: "400px 2px,250px 2px,500px 2px", backgroundRepeat: "repeat-x", backgroundPosition: "0 22%, 130px 48%, 270px 74%" }} />}

        {/* ---------- taxi ---------- */}
        <motion.div className="pointer-events-none absolute z-[20]" style={{ left: "clamp(0px, 3vw, 80px)", bottom: "calc(var(--road) * 0.24 + var(--lift) - 0.05 * clamp(300px, 42vw, 660px))", width: "clamp(300px, 42vw, 660px)", rotate: pitch, transformOrigin: "50% 85%" }}>
          <div className="engine">
            <Taxi wheel={wheel} brake={brake} blur={blur} beam={beam} />
          </div>
          {/* dust behind rear wheel */}
          <motion.div className="absolute" style={{ left: "6%", bottom: "13%", opacity: dustO }}>
            {[0, 1, 2, 3].map((k) => <span key={k} className="puff" style={{ animationDelay: `${k * 0.28}s` }} />)}
          </motion.div>
        </motion.div>

        {/* foreground grass */}
        {!lite && <Layer img={GRASS} offset={offset} f={1.7} height="9svh" bottom="0" z={30} size="1600px 100%" />}

        {/* ---------- HUD: route progress ---------- */}
        <div className="absolute inset-x-0 top-[72px] z-40 px-4 sm:top-[84px] sm:px-8">
          <div className="mx-auto max-w-5xl">
            <div className="relative h-10">
              <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-white/35" />
              <motion.div className="absolute left-0 top-1/2 h-[3px] -translate-y-1/2 rounded bg-gold" style={{ width: routeW }} />
              <motion.div className="absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-gold shadow-[0_0_0_6px_rgba(216,169,78,.25)]" style={{ left: routeL }} />
              {STOPS.map((s, i) => (
                <button key={s.id} onClick={() => goTo(i)} aria-label={`Go to ${s.name}`} className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2 p-2" style={{ left: `${(i / (N - 1)) * 100}%` }}>
                  <span className={`block h-2.5 w-2.5 rounded-full transition ${i <= stop ? "bg-white" : "bg-white/50"} group-hover:scale-150`} />
                  <span className={`absolute left-1/2 top-full hidden -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold uppercase tracking-wider [text-shadow:0_1px_6px_rgba(0,0,0,.7)] md:block ${i === stop ? "text-gold" : "text-white/75"}`}>{s.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- info card ---------- */}
        <div className="pointer-events-none absolute inset-x-0 top-[20svh] z-40 px-5 sm:top-[19svh] sm:px-10">
          <div className="mx-auto max-w-7xl">
            <AnimatePresence mode="wait">
              {revealed && (
                <motion.div key={place.id} initial={{ opacity: 0, y: 36 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="pointer-events-auto max-w-xl text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
                    Stop {String(stop + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}{place.num ? ` · Char Dham ${place.num}` : ""}
                  </p>
                  <h2 className="mt-2 font-display text-4xl font-medium leading-none tracking-tight sm:mt-3 sm:text-7xl">{place.name}</h2>
                  <p className="mt-3 text-sm font-medium text-white/80 sm:text-base">{place.gate}</p>
                  <p className="mt-4 hidden max-w-md text-sm leading-relaxed text-white/75 sm:block sm:text-base">{place.blurb}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5 text-[11px] sm:mt-5 sm:gap-2 sm:text-sm">
                    {[[MapPin, place.km], [Clock, place.time], [CalendarDays, place.season]].map(([Icon, t], k) => (
                      <span key={k} className="glass-lite inline-flex items-center gap-1.5 rounded-full px-3 py-1.5"><Icon size={14} className="text-gold" /> {t}</span>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
                    <a href={waLink(`Hello, I want to book a taxi from Haridwar to ${place.name}.`)} target="_blank" rel="noopener" onClick={trackWhatsApp} className="flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white shadow-xl transition hover:-translate-y-0.5">
                      <WhatsAppIcon className="h-4 w-4" /> Book {place.name} Taxi
                    </a>
                    <a href={`tel:${SITE.phoneRaw}`} onClick={trackCall} className="flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink shadow-xl transition hover:-translate-y-0.5">
                      <Phone size={15} /> Call
                    </a>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* now passing */}
        <div className="pointer-events-none absolute inset-x-0 top-[132px] z-40 flex justify-center px-4 sm:top-[150px]">
          <AnimatePresence mode="wait">
            {passing && !passing.photo && !revealed && (
              <motion.div key={passing.id} initial={{ opacity: 0, y: -14, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45 }} className="glass-lite flex max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-white">
                <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-gold text-ink"><MapPin size={17} /></span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-gold">Raste mein · {passing.tag}</span>
                  <span className="block truncate font-display text-lg leading-tight">{passing.name}</span>
                  <span className="block text-xs text-white/75">{passing.note}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ---------- HUD: speed + controls ---------- */}
        <div className="absolute bottom-[calc(var(--road)+14px)] right-4 z-40 flex items-center gap-3 sm:right-8">
          <div className="glass-lite rounded-2xl px-4 py-2.5 text-white">
            <div className="flex items-baseline gap-1.5">
              <motion.span className="font-display text-3xl tabular-nums leading-none">{kmh}</motion.span>
              <span className="text-[10px] uppercase tracking-widest text-white/70">km/h</span>
            </div>
            <p className="mt-1 max-w-[180px] truncate text-[11px] text-white/80">{travelling ? `Driving to ${place.name}…` : `Parked · ${place.name}`}</p>
          </div>
          <button onClick={() => setAuto((v) => !v)} className="flex items-center gap-2 rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink shadow-xl transition hover:bg-[#e6bd6c]">
            {auto ? <Pause size={16} /> : <Play size={16} />} <span className="hidden sm:inline">{auto ? "Pause" : "Auto drive"}</span>
          </button>
        </div>

        {/* scroll hint */}
        <AnimatePresence>
          {!started && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute bottom-[calc(var(--road)+18px)] left-1/2 z-40 hidden -translate-x-1/2 sm:block">
              <div className="glass-lite flex items-center gap-2 rounded-full px-5 py-2.5 text-sm text-white">
                <ChevronsDown size={16} className="cue text-gold" /> Scroll karo — gaadi chalegi
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
