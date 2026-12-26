"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { ArrowUpRight, Luggage, Minus, Pause, Play, Plus, RotateCcw, ShieldCheck, Snowflake, Users } from "lucide-react";
import { FLEET, PLACES, waLink } from "@/lib/site";
import Reveal from "./Reveal";
import RoadScene, { TRIP_PX } from "./fleet/RoadScene";
import Vehicle, { scaleOf } from "./fleet/Vehicle";

const ROUTES = PLACES.filter((p) => p.id !== "haridwar");
const MAX_PAX = Math.max(...FLEET.map((f) => f.cap));
const TOUR = ["rishikesh", "mussoorie", "kedarnath", "badrinath"]; // route each vehicle drives in the automatic tour
const ROAD_END = { kedarnath: "Sonprayag", yamunotri: "Janki Chatti" }; // where the motor road stops
const TRIP_SECONDS = 7;
const REST_MS = 2000;

const kmOf = (p) => Number(p.km.match(/\d+/)[0]);
const board = (p) => (p.id === "haridwar"
  ? { title: "Haridwar", note: "Shubh Yatra" }
  : { title: ROAD_END[p.id] ?? p.name, note: ROAD_END[p.id] ? `${p.name} yatra` : p.km });
const place = (id) => PLACES.find((p) => p.id === id);

export default function Fleet() {
  // `n` counts trips: every new trip restarts the drive
  const [ride, setRide] = useState({ car: 0, route: TOUR[0], from: "haridwar", n: 0 });
  const [auto, setAuto] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [arrived, setArrived] = useState(false);
  const [pax, setPax] = useState(null); // null until the visitor sets it
  const reduced = useReducedMotion();
  const stage = useRef(null);
  const rail = useRef(null);
  const visible = useInView(stage, { amount: 0.3 });
  const running = playing && visible;

  const trip = useMotionValue(0); // 0 at Haridwar, 1 at the destination
  const dist = useMotionValue(0); // px of road driven so far, never reset
  const drive = useRef(null);

  const f = FLEET[ride.car];
  const to = place(ride.route);
  const kmText = useTransform(trip, (t) => `${Math.round(t * kmOf(to))} km`);
  const dot = useTransform(trip, (t) => `${t * 100}%`);

  const go = (car, route) => {
    setArrived(false);
    setPlaying(true);
    setRide((r) => ({ car, route, from: r.route, n: r.n + 1 }));
  };
  const choose = (car, route = ride.route) => { setAuto(false); go(car, route); };

  useEffect(() => {
    if (reduced) { trip.set(1); setArrived(true); return; }
    const start = dist.get();
    trip.set(0);
    drive.current = animate(trip, 1, {
      duration: TRIP_SECONDS, ease: [0.3, 0.1, 0.3, 1],
      onUpdate: (t) => dist.set(start + t * TRIP_PX),
      onComplete: () => setArrived(true),
    });
    return () => drive.current?.stop();
  }, [ride.n, reduced, trip, dist]);

  // declared after the drive starts, so a new trip also respects pause and off-screen
  useEffect(() => { if (!arrived) drive.current?.[running ? "play" : "pause"](); }, [running, arrived, ride.n]);

  useEffect(() => {
    if (!arrived || !auto || !running || reduced) return;
    const next = (ride.car + 1) % FLEET.length;
    const t = setTimeout(() => go(next, TOUR[next]), REST_MS);
    return () => clearTimeout(t);
  }, [arrived, auto, running, reduced, ride.car]);

  // Phones: keep the chosen route in view. Moves only the rail, never the page.
  useEffect(() => {
    const r = rail.current, chip = r?.querySelector("[aria-pressed=true]");
    if (!chip || r.scrollWidth <= r.clientWidth) return;
    const a = r.getBoundingClientRect(), b = chip.getBoundingClientRect();
    r.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: reduced ? "auto" : "smooth" });
  }, [ride.route, reduced]);

  const changePax = (by) => {
    const n = Math.min(MAX_PAX, Math.max(1, (pax ?? 4) + by));
    setPax(n);
    const fit = FLEET.findIndex((v) => v.cap >= n);
    if (fit !== ride.car) choose(fit); else setAuto(false);
  };
  const pickCar = (k) => {
    if (pax > FLEET[k].cap) setPax(FLEET[k].cap);
    if (k === ride.car) setAuto(false); else choose(k);
  };

  const replay = arrived && !auto;
  const [ControlIcon, controlLabel] = replay ? [RotateCcw, "Drive again"] : playing ? [Pause, "Pause animation"] : [Play, "Play animation"];
  const message = `Hello, mujhe Haridwar se ${to.name} ke liye ${f.name} chahiye.${pax ? ` Passengers: ${pax}.` : ""} Rate bataiye.`;

  return (
    <MotionConfig reducedMotion="user">
      <section id="fleet" className="bg-sand/60 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Our Fleet</p>
              <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Har safar ke liye <span className="italic text-gold-deep">sahi gaadi</span></h2>
              <p className="mt-5 text-lg text-ink/70">Sanitized, well-maintained AC gaadiyan — carrier, music system aur charging point ke saath.</p>
            </div>
            <div role="group" aria-label="Number of passengers" className="flex flex-none items-center justify-between gap-5 rounded-2xl border border-ink/10 bg-white p-3 pl-5">
              <div><p className="font-medium">Kitne log hain?</p><p className="text-sm text-ink/65">Sahi gaadi hum chunenge</p></div>
              <div className="flex items-center gap-1">
                <button type="button" onClick={() => changePax(-1)} disabled={pax === 1} aria-label="One passenger less" className="grid h-11 w-11 place-items-center rounded-xl bg-sand transition hover:bg-gold active:scale-95 disabled:opacity-40"><Minus size={18} /></button>
                <output aria-live="polite" className="w-10 text-center font-display text-2xl tabular-nums">{pax ?? 4}</output>
                <button type="button" onClick={() => changePax(1)} disabled={pax === MAX_PAX} aria-label="One passenger more" className="grid h-11 w-11 place-items-center rounded-xl bg-sand transition hover:bg-gold active:scale-95 disabled:opacity-40"><Plus size={18} /></button>
              </div>
            </div>
          </Reveal>

          {/* choose a vehicle */}
          <div role="group" aria-label="Choose a vehicle" className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {FLEET.map((v, k) => {
              const on = k === ride.car;
              return (
                <button key={v.name} type="button" aria-pressed={on} onClick={() => pickCar(k)} className={`group relative flex flex-col rounded-2xl p-4 text-left transition-colors duration-300 sm:p-5 ${on ? "text-white" : "bg-white hover:bg-ivory"}`}>
                  {on && <motion.span layoutId="fleet-active" transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute inset-0 rounded-2xl bg-ink shadow-xl shadow-ink/20" />}
                  <span className="relative flex h-16 items-end sm:h-20">
                    <span className="block max-w-[170px] transition-transform duration-500 ease-out group-hover:translate-x-2" style={{ width: `${scaleOf(v.name) * 100}%` }}><Vehicle name={v.name} /></span>
                  </span>
                  <span className="relative mt-4 block font-display text-lg leading-tight sm:text-xl">{v.name}</span>
                  <span className={`relative mt-1 block text-sm ${on ? "text-white/75" : "text-ink/65"}`}>{v.seats} seats</span>
                  {v.popular && <span className="absolute right-3 top-3 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-ink">Most booked</span>}
                </button>
              );
            })}
          </div>

          <div className="mt-3 overflow-hidden rounded-3xl bg-ink text-white shadow-2xl shadow-ink/20">
            {/* the drive */}
            <div ref={stage} className="relative h-[400px] sm:h-[480px]">
              <RoadScene car={f.name} from={board(place(ride.from))} to={board(to)} trip={trip} dist={dist} moving={running && !arrived && !reduced} />
              <div className="pointer-events-none absolute inset-x-0 top-0 p-5 pr-20 sm:p-8 sm:pr-24">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={f.name} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }} transition={{ duration: 0.3 }}>
                    <h3 className="font-display text-3xl font-medium sm:text-5xl">{f.name}</h3>
                    <p className="mt-1 text-white/85 sm:text-lg">{f.models}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <button type="button" onClick={() => (replay ? go(ride.car, ride.route) : setPlaying(!playing))} aria-label={controlLabel} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-ink/55 transition hover:bg-white hover:text-ink motion-reduce:hidden sm:right-8 sm:top-8"><ControlIcon size={17} /></button>
            </div>

            {/* details; touching them stops the tour so nothing changes under the visitor's finger */}
            <div onPointerEnter={() => setAuto(false)} onFocus={() => setAuto(false)} className="p-5 sm:p-8">
              <div className="flex items-center gap-4 text-sm sm:text-base">
                <span className="flex-none">Haridwar</span>
                <span className="relative h-1 min-w-0 flex-1 rounded-full bg-white/20" aria-hidden="true">
                  <motion.span style={{ width: dot }} className="absolute inset-y-0 left-0 rounded-full bg-gold" />
                  <motion.span style={{ left: dot }} className="absolute top-1/2 -ml-2 -mt-2 h-4 w-4 rounded-full border-[3px] border-ink bg-gold" />
                </span>
                <span className="flex-none text-right"><span className="font-medium">{to.name}</span> <motion.span aria-hidden="true" className="inline-block w-16 tabular-nums text-gold">{kmText}</motion.span></span>
              </div>

              <div ref={rail} role="group" aria-label="Choose a route from Haridwar" className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
                {ROUTES.map((r) => (
                  <button key={r.id} type="button" aria-pressed={r.id === ride.route} onClick={() => r.id !== ride.route && choose(ride.car, r.id)} className={`flex-none rounded-full border px-4 py-2.5 text-sm font-medium transition ${r.id === ride.route ? "border-gold bg-gold text-ink" : "border-white/25 hover:border-white"}`}>{r.name}</button>
                ))}
              </div>

              <div className="mt-7 grid items-center gap-6 border-t border-white/15 pt-7 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="text-lg">{f.best}</p>
                  <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-white/80 sm:flex sm:flex-wrap">
                    {[[Users, `${f.seats} seats`], [Luggage, f.bags], [Snowflake, "Full AC"], [ShieldCheck, "Verified driver"]].map(([Icon, t]) => (
                      <li key={t} className="flex items-center gap-2.5"><Icon size={18} className="flex-none text-gold" strokeWidth={1.7} /> {t}</li>
                    ))}
                  </ul>
                </div>
                <a href={waLink(message)} target="_blank" rel="noopener" className="sweep group flex items-center justify-center gap-2 rounded-2xl bg-gold px-7 py-4 font-semibold text-ink transition hover:bg-[#e6bd69] active:scale-[.98]">
                  WhatsApp par rate pucho <ArrowUpRight size={18} className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
