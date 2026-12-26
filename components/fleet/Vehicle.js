"use client";
import { useId } from "react";
import { motion } from "framer-motion";

// Side views drawn in units of 1 cm (nose to the right), so the four vehicles keep their true relative size.
// Each: length, height, wheel radius / centres, sill height, outline up to the front bumper, glass, door gaps.
const SHAPES = {
  Sedan: {
    l: 400, h: 152, r: 31, wheels: [78, 323], sill: 129,
    top: "M6 118 L4 84 Q5 66 14 60 L62 54 Q92 28 122 14 Q152 4 196 4 Q238 5 262 20 L308 54 Q362 60 384 74 Q396 82 396 100 L396 118 Q394 128 384 129",
    glass: ["M92 53 L126 24 Q152 13 190 13 L192 54 Z", "M200 13 Q234 14 254 26 L288 54 L202 54 Z", "M264 25 L302 54 L296 54 L260 27 Z"],
    doors: "M196 12 V122 M112 62 Q118 84 124 96 M290 56 Q296 84 286 104", handles: [[166, 68], [262, 68]],
    lamp: "M352 68 Q380 74 391 88 L364 86 Q354 80 352 68 Z", tail: "M7 66 Q18 60 30 60 L26 78 L5 82 Z", mirror: [276, 50], band: [128, 158, 84],
  },
  "Ertiga / Marazzo": {
    l: 440, h: 169, r: 32, wheels: [82, 356], sill: 145,
    top: "M6 132 L4 92 Q4 72 10 62 L26 22 Q32 10 50 8 Q130 2 210 5 Q258 8 284 24 L340 62 Q396 70 422 84 Q436 92 436 110 L436 134 Q434 144 424 145",
    glass: ["M34 58 L46 25 Q50 17 62 17 L104 15 V60 Z", "M112 15 L196 14 L198 62 L112 60 Z", "M206 14 Q252 16 274 30 L316 62 L208 62 Z", "M288 30 L334 62 L326 62 L282 31 Z"],
    doors: "M202 12 V138 M108 14 V84 Q116 98 126 108 M320 64 Q326 94 314 122", handles: [[168, 77], [282, 77]],
    lamp: "M384 76 Q418 84 430 98 L400 98 Q386 90 384 76 Z", tail: "M10 62 L24 58 L28 92 L5 96 Z", mirror: [304, 57], band: [130, 176, 96],
  },
  "Innova Crysta": {
    l: 474, h: 180, r: 36, wheels: [92, 367], sill: 153,
    top: "M6 140 L5 98 Q4 78 10 68 L24 24 Q30 10 50 8 Q150 2 232 6 Q280 9 308 26 L364 66 Q424 72 452 88 Q469 96 470 116 L470 142 Q468 152 456 153",
    glass: ["M34 63 L45 27 Q50 18 62 18 L116 16 V65 Z", "M124 16 L212 15 L214 67 L124 65 Z", "M222 15 Q274 18 296 31 L342 67 L224 67 Z", "M312 32 L358 66 L349 66 L305 33 Z"],
    doors: "M218 13 V146 M120 15 V90 Q128 106 140 116 M344 70 Q350 98 326 124", handles: [[182, 82], [304, 82]],
    lamp: "M412 80 Q448 88 464 103 L430 103 Q414 95 412 80 Z", tail: "M10 68 L26 62 L32 100 L5 104 Z", mirror: [328, 61], band: [144, 176, 102], luggage: true,
  },
  "Tempo Traveller": {
    l: 620, h: 262, r: 37, wheels: [130, 490], sill: 232,
    top: "M8 218 L8 40 Q8 12 36 10 L440 8 Q486 8 506 34 L550 108 L596 124 Q614 130 614 152 L614 222 Q612 232 600 232",
    glass: ["M30 46 H98 V112 H30 Z", "M106 46 H174 V112 H106 Z", "M182 46 H250 V112 H182 Z", "M258 46 H326 V112 H258 Z", "M334 46 H402 V112 H334 Z", "M422 46 H482 L518 110 H422 Z", "M502 42 L542 108 L532 108 L494 42 Z"],
    doors: "M412 34 V222 M330 34 V222 M526 116 Q532 150 526 184", handles: [[392, 142], [430, 142]],
    lamp: "M578 138 Q604 142 611 156 L611 172 L584 168 Z", tail: "M9 132 H20 V180 H9 Z", mirror: [520, 100], band: [174, 230, 150],
  },
};

const LONGEST = SHAPES["Tempo Traveller"].l;
/** Width relative to the longest vehicle, 0 to 1. */
export const scaleOf = (name) => SHAPES[name].l / LONGEST;
/** Wheel radius as a share of the vehicle's length, to turn distance into rotation. */
export const wheelShare = (name) => SHAPES[name].r / SHAPES[name].l;

export default function Vehicle({ name, rotate = 0, lights = false, moving = false }) {
  const id = useId();
  const s = SHAPES[name];
  const cy = s.h - s.r, R = s.r + 6, dy = s.sill - cy, dx = Math.sqrt(R * R - dy * dy);
  const arch = (x) => `L${x + dx} ${s.sill} A${R} ${R} 0 1 0 ${x - dx} ${s.sill}`;
  const start = s.top.match(/^M(\d+) (\d+)/);
  const body = `${s.top} ${arch(s.wheels[1])} ${arch(s.wheels[0])} L18 ${s.sill} Q${start[1]} ${s.sill} ${start[1]} ${start[2]} Z`;
  const [bx, bw, by] = s.band;

  return (
    <svg viewBox={`0 0 ${s.l} ${s.h}`} className="block w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#f1f3f4" /><stop offset="1" stopColor="#aab4bc" /></linearGradient>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5b7482" /><stop offset=".5" stopColor="#22323d" /><stop offset="1" stopColor="#0f1a24" /></linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff0b8" stopOpacity=".65" /><stop offset="1" stopColor="#fff0b8" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
      </defs>
      <ellipse cx={s.l / 2} cy={s.h - 1} rx={s.l / 2} ry="9" fill="#0a1017" opacity=".5" />
      {lights && <path d={`M${s.l - 8} ${s.sill - 48} L${s.l + 330} ${s.h - 58} V${s.h + 4} L${s.l - 8} ${s.sill - 34} Z`} fill={`url(#${id}l)`} />}
      {s.wheels.map((x) => <circle key={x} cx={x} cy={cy} r={R - 1} fill="#0d1318" />)}

      <g className={moving ? "engine" : undefined}>
        {s.luggage && (
          <g>
            <path d="M84 2 H226 M96 2 V9 M154 2 V6 M214 2 V7" stroke="#1b242c" strokeWidth="4" strokeLinecap="round" />
            <rect x="98" y="-28" width="56" height="28" rx="6" fill="#8f3a2f" /><rect x="158" y="-20" width="50" height="20" rx="5" fill="#2f5d57" />
            <path d="M114 -28 V0 M138 -28 V0" stroke="#e7c98a" strokeWidth="3" />
          </g>
        )}
        <path d={body} fill={`url(#${id}b)`} />
        <g clipPath={`url(#${id}c)`}>
          <rect y={s.sill - 13} width={s.l} height="16" fill="#27323b" />
          <rect x={bx} y={by} width={bw} height="7" fill="#d8a94e" />
          <rect x={bx} y={by + 10} width={bw} height="2.5" fill="#d8a94e" />
        </g>
        {s.glass.map((d) => <path key={d} d={d} fill={`url(#${id}g)`} stroke="#141d25" strokeWidth="2" strokeLinejoin="round" />)}
        <path d={s.doors} fill="none" stroke="#8b979f" strokeWidth="1.5" />
        {s.handles.map(([x, y]) => <rect key={x} x={x} y={y} width="18" height="4" rx="2" fill="#7b8790" />)}
        <rect x={s.mirror[0]} y={s.mirror[1]} width="17" height="12" rx="4" fill="#dfe4e7" stroke="#8b979f" />
        <path d={s.lamp} fill={lights ? "#fff3c4" : "#d5e2ea"} stroke="#6d7a84" strokeWidth="1.5" />
        <path d={s.tail} fill={lights && !moving ? "#ff4a36" : "#b3261b"} />
      </g>

      {s.wheels.map((x) => (
        <g key={x} transform={`translate(${x} ${cy})`}>
          <circle r={s.r} fill="#161c21" />
          <motion.g style={{ rotate, transformBox: "fill-box", transformOrigin: "center" }}>
            <circle r={s.r * 0.68} fill="#cdd5da" />
            {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d={`M${-s.r * 0.14} ${-s.r * 0.2} L${-s.r * 0.26} ${-s.r * 0.58} H${s.r * 0.26} L${s.r * 0.14} ${-s.r * 0.2} Z`} fill="#36424b" />)}
            <circle r={s.r * 0.13} fill="#7b8790" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}
