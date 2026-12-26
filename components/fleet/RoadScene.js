"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import Vehicle, { scaleOf, wheelShare } from "./Vehicle";

export const TRIP_PX = 3000; // road that passes under the car on one trip
const TILE = 1300;           // two tiles always cover the stage (max 1240px wide)

/** Scenery strip that repeats every TILE px and moves at `speed` times the road. */
function Layer({ dist, speed, height, className = "", children }) {
  const x = useTransform(dist, (d) => -((d * speed) % TILE));
  return (
    <motion.svg style={{ x }} width={TILE * 2} height={height} viewBox={`0 0 ${TILE * 2} ${height}`} className={`absolute left-0 max-w-none will-change-transform ${className}`} aria-hidden="true">
      {children}
      <g transform={`translate(${TILE} 0)`}>{children}</g>
    </motion.svg>
  );
}

const PINES = [40, 78, 210, 330, 356, 392, 560, 700, 738, 905, 940, 1060, 1190, 1222];

/** Green highway board. `offset` is how far it still is from its place on the road, in px. */
function Board({ title, note, offset }) {
  return (
    <motion.div style={{ x: offset }} className="absolute bottom-[104px] right-4 flex w-36 flex-col items-center sm:right-6 sm:w-44 lg:right-12">
      <div className="w-full rounded-lg border-2 border-white bg-[#12613f] px-3 py-2 text-center text-white shadow-lg">
        <p className="font-semibold leading-tight sm:text-lg">{title}</p>
        <p className="text-xs text-white/90 sm:text-sm">{note}</p>
      </div>
      <div className="flex w-3/5 justify-between"><span className="h-24 w-1.5 sm:h-36 lg:h-20 bg-[#8b979f]" /><span className="h-24 w-1.5 sm:h-36 lg:h-20 bg-[#8b979f]" /></div>
    </motion.div>
  );
}

/** Drives in from the left, stays centred while the scenery moves, leaves on the right. */
function Car({ name, dist, moving, stageW }) {
  const x = useMotionValue(0);
  const full = Math.min(560, stageW * 0.86);
  const width = full * scaleOf(name);
  const rotate = useTransform([dist, x], ([d, v]) => (((d + v) / (width * wheelShare(name))) * 180) / Math.PI);
  const away = stageW / 2 + width;
  return (
    <motion.div
      style={{ x, width, marginLeft: -width / 2 }} className="absolute bottom-[62px] left-1/2 will-change-transform"
      initial={{ x: -away }} animate={{ x: 0, transition: { duration: 1.5, ease: [0.16, 0.8, 0.3, 1] } }} exit={{ x: away, transition: { duration: 0.9, ease: [0.6, 0, 0.9, 0.5] } }}
    >
      {moving && [0, 1, 2].map((k) => <span key={k} aria-hidden="true" className="taxi-dust" style={{ animationDelay: `${k * 0.25}s` }} />)}
      <Vehicle name={name} rotate={rotate} moving={moving} lights />
    </motion.div>
  );
}

export default function RoadScene({ car, from, to, trip, dist, moving }) {
  const ref = useRef(null);
  const [stageW, setStageW] = useState(1200);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setStageW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const behind = useTransform(trip, (t) => -t * TRIP_PX);
  const ahead = useTransform(trip, (t) => (1 - t) * TRIP_PX);

  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-0 overflow-hidden" style={{ background: "linear-gradient(#0f1a24 0%, #24424c 38%, #7d8f7f 62%, #e3b765 82%)" }}>
      <Layer dist={dist} speed={0.05} height={260} className="bottom-[40px] sm:bottom-[120px]">
        <path d="M0 200 L110 110 L170 150 L300 30 L390 120 L450 84 L570 190 L690 90 L760 140 L900 14 L1010 126 L1080 80 L1200 170 L1300 200 V260 H0 Z" fill="#5d7680" />
        <path d="M300 30 L258 69 L282 66 L298 84 L318 62 L344 74 Z M900 14 L848 61 L876 58 L896 82 L920 56 L950 65 Z M690 90 L660 115 L684 112 L700 122 L716 109 Z M110 110 L84 131 L108 128 L132 125 Z" fill="#eef2f1" />
      </Layer>
      <Layer dist={dist} speed={0.16} height={190} className="bottom-[96px]">
        <path d="M0 120 C120 40 220 50 330 110 S560 150 680 70 S900 40 1010 110 S1220 160 1300 120 V190 H0 Z" fill="#2b5148" />
      </Layer>
      <Layer dist={dist} speed={0.42} height={150} className="bottom-[92px]">
        <path d="M0 100 C160 60 260 120 420 92 S720 60 860 98 S1160 122 1300 100 V150 H0 Z" fill="#0d2923" />
        {PINES.map((x, i) => { const h = 46 + (i % 4) * 11; return <path key={x} d={`M${x} ${104 - h} l${h * 0.26} ${h * 0.5} h-${h * 0.1} l${h * 0.2} ${h * 0.55} h-${h * 0.72} l${h * 0.2} -${h * 0.55} h-${h * 0.1} Z`} fill="#0b221d" />; })}
      </Layer>
      {/* road */}
      <div className="absolute inset-x-0 bottom-0 h-[104px] bg-[#262e36]" />
      <Layer dist={dist} speed={1} height={136} className="bottom-0">
        {/* parapet blocks along the ghat road, lane dashes in front of the car */}
        {Array.from({ length: 13 }, (_, i) => <g key={i}><rect x={i * 100 + 10} y="16" width="64" height="18" rx="2" fill="#efe8d9" /><rect x={i * 100 + 34} y="16" width="16" height="18" fill="#1b242c" /></g>)}
        <rect y="33" width={TILE + 1} height="3" fill="#d8a94e" />
        {Array.from({ length: 13 }, (_, i) => <rect key={i} x={i * 100 + 20} y="100" width="52" height="4" rx="2" fill="#fff" opacity=".75" />)}
      </Layer>
      <Board title={from.title} note={from.note} offset={behind} />
      <Board title={to.title} note={to.note} offset={ahead} />
      <AnimatePresence initial={false}><Car key={car} name={car} dist={dist} moving={moving} stageW={stageW} /></AnimatePresence>
    </div>
  );
}
