"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { Pause, Play, MapPin, Mountain, Route, ArrowUpRight, Car } from "lucide-react";
import { PLACES, mapsLink } from "@/lib/site";
import HeroTaxi, { TAXI_VB, WHEEL_R } from "./HeroTaxi";
import Passengers, { BOARD } from "./People";
import ArrivalFx from "./ArrivalFx";

const N = PLACES.length;
const HALT = 5200;      // ms parked at every destination, passengers standing outside
const DRIVE = 3.4;      // s between two neighbouring destinations
const MIN_GAP = 1.45;   // car widths between stops; narrower screens pan along with the car
const H = 188;          // px height of the road scene
const LOW = 136, HIGH = 112; // road y at the lowest / highest altitude

const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const alts = PLACES.map((p) => p.alt);
const lo = Math.min(...alts), hi = Math.max(...alts);
const STOP_Y = alts.map((a) => LOW - ((a - lo) / (hi - lo)) * (LOW - HIGH));
const km = (p) => p.km.match(/\d+/)?.[0] ?? "0";

const roadY = (p) => {
  const q = clamp(p, 0, N - 1), i = Math.min(N - 2, Math.floor(q)), t = q - i;
  return STOP_Y[i] + (STOP_Y[i + 1] - STOP_Y[i]) * t * t * (3 - 2 * t);
};

/**
 * Road strip at the foot of the hero. The taxi drives left to right, halts at every
 * destination, where the passengers get out and stand beside it, leaves on the right and starts again from Haridwar.
 * `pos` is the car's position in stops (0 = Haridwar, N-1 = Badrinath).
 */
export default function TaxiRoute({ active, onArrive, onDepart }) {
  const box = useRef(null);
  const [w, setW] = useState(1200);
  const [playing, setPlaying] = useState(true);
  const [parked, setParked] = useState(true);
  const [moving, setMoving] = useState(false);
  const [heading, setHeading] = useState(0); // stop the taxi is at or driving to
  const [visits, setVisits] = useState(0);   // replays the welcome effect at every halt
  const [out, setOut] = useState(true); // passengers are standing outside
  const aboard = useRef(false);         // everyone has finished getting in
  const [visible, setVisible] = useState(true);
  const [stop, setStop] = useState(0);
  const run = useRef(null);
  // applied after mount so server and client markup match
  const reduced = useReducedMotion();
  const [still, setStill] = useState(false);
  useEffect(() => setStill(!!reduced), [reduced]);

  useIsoLayout(() => {
    const el = box.current;
    const measure = () => setW(el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); run.current?.stop(); };
  }, []);

  const carW = w < 640 ? 158 : 204;
  const geo = useMemo(() => {
    // end stops leave room for the passengers and, on wide screens, the floating call buttons
    const pad = Math.max(carW * (w < 768 ? 0.95 : 1.4), (w - 1280) / 2 + 80);
    const gap = Math.max(MIN_GAP * carW, (w - pad * 2) / (N - 1));
    const world = pad * 2 + gap * (N - 1);
    const xs = PLACES.map((_, i) => pad + i * gap);
    let d = `M-200 ${STOP_Y[0]} H${xs[0]}`;
    for (let i = 1; i < N; i++) d += ` C${xs[i - 1] + gap / 3} ${STOP_Y[i - 1]} ${xs[i] - gap / 3} ${STOP_Y[i]} ${xs[i]} ${STOP_Y[i]}`;
    d += ` H${world + 200}`;
    return { pad, gap, world, xs, d, off: (pad + carW) / gap };
  }, [w, carW]);

  const pos = useMotionValue(0);
  const fade = useMotionValue(1);
  const x = useTransform(pos, (p) => geo.pad + p * geo.gap);
  // Same curve as the drawn road: x is linear in t, y is a smoothstep.
  const y = useTransform(pos, roadY);
  const tilt = useTransform(pos, (p) => {
    if (p <= 0 || p >= N - 1) return 0;
    const i = Math.floor(p), t = p - i;
    return (Math.atan(((STOP_Y[i + 1] - STOP_Y[i]) * 6 * t * (1 - t)) / geo.gap) * 180) / Math.PI;
  });
  const carX = useTransform(x, (v) => v - carW / 2);
  const carY = useTransform(y, (v) => v - (carW * TAXI_VB.ground) / TAXI_VB.w);
  const wheel = useTransform(x, (v) => ((v / ((WHEEL_R * carW) / TAXI_VB.w)) * 180) / Math.PI);
  const camera = useTransform(x, (v) => -clamp(v - w / 2, 0, geo.world - w));
  const done = useTransform(x, (v) => Math.max(0, v + 200));

  const arrive = useCallback((i) => { setStop(i); setParked(true); setOut(true); aboard.current = false;
    setMoving(false); setHeading(i); setVisits((v) => v + 1);
    // where the car stands on screen, so the photo can open from it
    const b = box.current.getBoundingClientRect(), wx = geo.xs[i];
    onArrive(i, { x: b.left + wx - clamp(wx - w / 2, 0, geo.world - w), y: b.top + STOP_Y[i] - carW * 0.2 });
  }, [onArrive, geo, w, carW]);

  const driveTo = useCallback(async (i) => {
    run.current?.stop();
    let cancelled = false, current;
    run.current = { stop: () => { cancelled = true; current?.stop(); }, pause: () => current?.pause(), play: () => current?.play() };
    const step = async (...args) => { current = animate(...args); await current; return !cancelled; };

    if (still) { fade.set(1); pos.set(i); arrive(i); return; }
    setParked(false); setHeading(i); onDepart(i);
    // everyone gets back in before the taxi moves
    if (!aboard.current) {
      setOut(false);
      if (!(await step(0, 1, { duration: BOARD }))) return;
      aboard.current = true;
    }
    setMoving(true);
    // The car never reverses: for an earlier stop it re-enters from the left.
    if (i <= pos.get()) {
      const looping = i === 0 && pos.get() >= N - 1;
      if (looping) { if (!(await step(pos, N - 1 + geo.off, { duration: 1.8, ease: "easeIn" }))) return; }
      if (!(await step(fade, 0, { duration: 0.25 }))) return;
      pos.set(i === 0 ? -geo.off : i - 0.7);
    }
    animate(fade, 1, { duration: 0.3 });
    const legs = Math.abs(i - pos.get());
    const ok = await step(pos, i, {
      duration: clamp(legs * DRIVE, 1.8, 6), ease: [0.45, 0, 0.25, 1],
    });
    if (ok) arrive(i);
  }, [arrive, fade, geo.off, onDepart, pos, still]);

  // halt, then on to the next destination
  useEffect(() => {
    if (!playing || !parked || !visible || still) return;
    const t = setTimeout(() => driveTo((stop + 1) % N), HALT);
    return () => clearTimeout(t);
  }, [playing, parked, visible, still, stop, driveTo]);

  const toggle = () => {
    if (!parked) run.current?.[playing ? "pause" : "play"](); // also freezes the car mid-drive
    setPlaying(!playing);
  };

  const p = PLACES[active];

  return (
    <div role="group" aria-label="Taxi route: popular destinations in Uttarakhand" className="relative w-full">
      {/* where the taxi is */}
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-4 px-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={p.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} className="flex min-h-[11.5rem] min-w-0 flex-col justify-end text-white sm:min-h-[4.5rem]">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-2xl sm:text-3xl">
                <span className="sr-only">{p.name}</span>
                {[...p.name].map((c, k) => (
                  <motion.span key={k} aria-hidden="true" className="inline-block" initial={still ? false : { opacity: 0, y: 18, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ delay: 0.12 + k * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>{c}</motion.span>
                ))}
              </span>
              <span className="text-sm text-white/75">{p.spot}, {p.district}</span>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-white/85">
              <span className="flex items-center gap-1.5"><Mountain size={14} className="text-gold" /> {p.alt.toLocaleString("en-IN")} m</span>
              {p.id !== "haridwar" && <span className="flex items-center gap-1.5"><Route size={14} className="text-gold" /> {p.km} · {p.time}</span>}
              <span className="flex items-center gap-1.5"><Car size={14} className="flex-none text-gold" /> {p.road}</span>
              <a href={mapsLink(p)} target="_blank" rel="noopener" className="flex items-center gap-1 font-semibold text-gold underline-offset-4 hover:underline">
                <MapPin size={14} /> Google Maps <ArrowUpRight size={13} />
              </a>
            </p>
          </motion.div>
        </AnimatePresence>
        <div className="flex flex-none items-center gap-3">
        <span className="glass mb-3 hidden items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-white lg:flex">
          <span className={`h-2 w-2 rounded-full ${parked ? "bg-[#25D366]" : "bg-gold ring-gold"}`} />
          {parked ? `Arrived at ${PLACES[heading].name}` : `Next stop: ${PLACES[heading].name}`}
        </span>
        {!still && (
          <button type="button" onClick={toggle} aria-label={playing ? "Pause taxi" : "Start taxi"} className="glass mb-3 grid h-11 w-11 flex-none place-items-center rounded-full text-white transition hover:bg-white hover:text-ink">
            {playing ? <Pause size={17} /> : <Play size={17} className="translate-x-px" />}
          </button>
        )}
        </div>
      </div>

      {/* road */}
      <div ref={box} className="relative w-full overflow-hidden" style={{ height: H }}>
        <motion.div className="absolute left-0 top-0 h-full will-change-transform" style={{ width: geo.world, x: camera }}>
          <svg width={geo.world} height={H} className="absolute inset-0 overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="tr-hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d2923" /><stop offset="1" stopColor="#0a1017" /></linearGradient>
              <clipPath id="tr-done"><motion.rect x="-200" y="0" height={H} width={done} /></clipPath>
            </defs>
            <path d={`${geo.d} V${H + 20} H-200 Z`} fill="url(#tr-hill)" />
            <path d={geo.d} fill="none" stroke="#262e36" strokeWidth="13" />
            <path d={geo.d} fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="1.6" strokeDasharray="12 12" />
            <path d={geo.d} fill="none" stroke="#d8a94e" strokeWidth="2.6" clipPath="url(#tr-done)" />
          </svg>

          {PLACES.map((d, i) => {
            const on = i === stop && parked;
            return (
              <button
                key={d.id} type="button" onClick={() => { if (!on) driveTo(i); }}
                aria-label={`${d.name}, ${d.alt} metres`} aria-current={on ? "location" : undefined}
                className="group absolute top-0 h-full -translate-x-1/2 text-center" style={{ left: geo.xs[i], width: geo.gap - 8 }}
              >
                {/* highway kilometre stone, ahead of the parked car and its passengers */}
                <motion.span aria-hidden="true" initial={false} animate={on && !still ? { scale: [1, 1.35, 1], y: [0, -8, 0] } : { scale: 1, y: 0 }} transition={{ duration: 0.6 }} className="absolute flex h-[34px] w-[30px] flex-col overflow-hidden rounded-t-full bg-[#f4f1e8] text-ink shadow-md" style={{ left: `calc(50% + ${carW * 0.72}px)`, top: roadY(i + (carW * 0.8) / geo.gap) - 40 }}>
                  <span className={`h-3 w-full transition-colors duration-500 ${on ? "bg-gold" : "bg-[#e9b913]"}`} />
                  <span className="mt-0.5 text-[11px] font-bold leading-none tabular-nums">{km(d)}</span>
                  <span className="mt-px text-[8px] font-semibold leading-none">km</span>
                </motion.span>
                <span className="absolute inset-x-0" style={{ top: STOP_Y[i] + 14 }}>
                  <span className={`block text-sm font-semibold transition-colors duration-300 ${on ? "text-gold" : "text-white group-hover:text-gold"}`}>{d.name}</span>
                  <span className="block text-xs tabular-nums text-white/65">{d.alt.toLocaleString("en-IN")} m</span>
                </span>
              </button>
            );
          })}

          <motion.div className="pointer-events-none absolute left-0 top-0" style={{ width: carW, x: carX, y: carY, rotate: tilt, opacity: fade, transformOrigin: "50% 96%" }}>
            {moving && playing && !still && (
              <span aria-hidden="true">
                {[0, 1, 2, 3].map((k) => <span key={k} className="taxi-dust" style={{ animationDelay: `${k * 0.2}s` }} />)}
                {[0.18, 0.36, 0.56].map((t, k) => <span key={t} className="taxi-streak" style={{ top: carW * 0.5 * t, animationDelay: `${k * 0.17}s` }} />)}
              </span>
            )}
            {/* nose lifts on pulling away, dips on braking */}
            <motion.div initial={false} animate={{ rotate: still ? 0 : moving ? [0, -2, 0] : [0, 2.2, -0.7, 0] }} transition={{ duration: 0.8, ease: "easeOut" }} style={{ transformOrigin: "50% 90%" }}>
              <HeroTaxi rotate={wheel} parked={parked} moving={moving} seated={!out} />
            </motion.div>
          </motion.div>

          <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${geo.xs[stop]}px, ${STOP_Y[stop] + 5}px)` }}>
            {visits > 0 && parked && !still && <ArrivalFx key={visits} carW={carW} />}
            <Passengers out={out} carW={carW} still={still} roadDy={(dx) => roadY(stop + dx / geo.gap) - STOP_Y[stop]} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
