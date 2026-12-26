"use client";
import { motion } from "framer-motion";
import { PASSENGERS, WALK, Seated } from "./People";

// Real Innova Crysta cut out from a photo and repainted taxi yellow. All overlays use the photo's own pixel space (W x H).
const W = 1544, H = 765;
export const TAXI_VB = { w: W, h: H, ground: 682 };
export const WHEEL_R = 118;
const IMG = "/taxi/taxi-yellow.webp";
const WHEELS = [{ cx: 435, cy: 598, d: 182 }, { cx: 1327, cy: 562, d: 132 }]; // alloys only, tyres stay still

function Wheel({ cx, cy, d, rotate }) {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        left: `${((cx - d / 2) / W) * 100}%`, top: `${((cy - d / 2) / H) * 100}%`, width: `${(d / W) * 100}%`, aspectRatio: "1", rotate,
        backgroundImage: `url(${IMG})`, backgroundRepeat: "no-repeat", backgroundSize: `${(W / d) * 100}% auto`,
        backgroundPosition: `${((cx - d / 2) / (W - d)) * 100}% ${((cy - d / 2) / (H - d)) * 100}%`,
      }}
    />
  );
}

const SEATS = [
  { kind: "elder", x: 425, y: 178, win: "rear" },
  { kind: "child", x: 583, y: 208, win: "mid" },
  { kind: "mother", x: 680, y: 184, win: "mid" },
  { kind: "father", x: 780, y: 180, win: "mid" },
];

// a seat fills only once that passenger has walked back to the door
const boardedAt = (kind) => PASSENGERS.find((p) => p.kind === kind).delay + WALK - 0.1;

/** `seated`: passengers are inside. The driver never leaves the wheel. */
export default function HeroTaxi({ rotate, parked, moving, seated }) {
  const lit = { opacity: parked ? 1 : 0, transition: "opacity .3s" };
  return (
    <div className="relative" style={{ aspectRatio: `${W} / ${H}`, rotate: "1.4deg" }} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="ht-shadow"><stop offset="0" stopColor="#000" stopOpacity=".85" /><stop offset=".7" stopColor="#000" stopOpacity=".5" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <linearGradient id="ht-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff3c4" stopOpacity=".7" /><stop offset="1" stopColor="#fff3c4" stopOpacity="0" /></linearGradient>
        </defs>
        <ellipse cx="800" cy="668" rx="790" ry="46" fill="url(#ht-shadow)" transform="rotate(-3 800 668)" />
        <path d="M1490 365 L2200 300 V640 L1490 400 Z" fill="url(#ht-beam)" style={{ opacity: moving ? 1 : 0, transition: "opacity .5s" }} />
      </svg>
      <div className={parked ? "absolute inset-0" : "engine absolute inset-0"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={IMG} alt="" width={W} height={H} draggable={false} className="absolute inset-0 h-full w-full select-none" />
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <clipPath id="ht-rear"><path d="M238 114 L558 106 L513 256 L400 252 Z" /></clipPath>
            <clipPath id="ht-mid"><path d="M577 110 L832 116 L842 275 L625 261 L527 256 Z" /></clipPath>
            <clipPath id="ht-front"><path d="M880 124 L1000 138 L1142 208 L1152 298 L916 282 Z" /></clipPath>
            <linearGradient id="ht-glare" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#cfe6f5" stopOpacity=".3" /><stop offset=".45" stopColor="#0b1620" stopOpacity=".12" /><stop offset="1" stopColor="#0b1620" stopOpacity=".4" /></linearGradient>
            <radialGradient id="ht-tail"><stop offset="0" stopColor="#ff6a55" /><stop offset="1" stopColor="#ff1a00" stopOpacity="0" /></radialGradient>
          </defs>
          {/* people behind the glass */}
          {SEATS.map((s) => (
            <g key={s.kind} clipPath={`url(#ht-${s.win})`} style={{ opacity: seated ? 1 : 0, transition: `opacity .2s ${seated ? boardedAt(s.kind) : 0}s` }}>
              <g transform={`translate(${s.x} ${s.y}) scale(${s.kind === "child" ? 4 : 4.7})`}><Seated kind={s.kind} /></g>
            </g>
          ))}
          <g clipPath="url(#ht-front)"><g transform="translate(948 196) scale(4.7)"><Seated kind="driver" /></g></g>
          <path d="M617 112 L625 262" stroke="#14181c" strokeWidth="9" />
          <path d="M238 114 L558 106 L513 256 L400 252 Z M577 110 L832 116 L842 275 L625 261 L527 256 Z M880 124 L1000 138 L1142 208 L1152 298 L916 282 Z" fill="url(#ht-glare)" />
          {/* mirrored brand text on the roof rail */}
          <rect x="268" y="48" width="42" height="13" fill="#16181b" />
          {/* taxi chequer band along the doors */}
          <g transform="translate(612 392) rotate(1.6)">
            {Array.from({ length: 24 }, (_, i) => <rect key={i} x={i * 24} y={i % 2 ? 24 : 0} width="24" height="24" fill="#14181d" />)}
          </g>
          {/* luggage on the carrier, taxi lamp */}
          <g transform="rotate(3 460 30)">
            <rect x="350" y="-32" width="130" height="58" rx="12" fill="#8f3a2f" /><path d="M385 -32 V26 M445 -32 V26" stroke="#e7c98a" strokeWidth="7" />
            <rect x="488" y="-18" width="96" height="44" rx="10" fill="#2f5d57" />
            <path d="M330 29 H600" stroke="#16181b" strokeWidth="9" strokeLinecap="round" />
          </g>
          <g transform="rotate(6 720 28)">
            <rect x="628" y="-14" width="184" height="60" rx="12" fill="#fff8dc" stroke="#14181d" strokeWidth="5" />
            <text x="720" y="33" textAnchor="middle" fontSize="50" fontWeight="800" letterSpacing="5" fill="#14181d" fontFamily="system-ui, sans-serif">TAXI</text>
          </g>
          <circle cx="108" cy="282" r="95" fill="url(#ht-tail)" style={lit} />
        </svg>
      </div>
      {WHEELS.map((w) => <Wheel key={w.cx} {...w} rotate={rotate} />)}
    </div>
  );
}
