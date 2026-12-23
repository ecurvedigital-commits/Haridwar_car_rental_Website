"use client";
import { motion } from "framer-motion";

/**
 * Real photo taxi: a Toyota Innova Crysta (the Char Dham workhorse), cut out from a real photograph.
 * The alloy wheels are cropped from the same photo and spun, so they keep their real spokes.
 * Overlays (all in image space, W x H): roof luggage + taxi lamp, brake light glow, headlight beam.
 */
const W = 1544;
const H = 765;
// overlays were authored on the 5.8°-rotated 1578x850 canvas; the image is now rotated 2.5° (1544x765)
const R = (-3.3 * Math.PI) / 180;
const map = ([x, y]) => {
  const dx = x - 789, dy = y - 425;
  return [W / 2 + dx * Math.cos(R) - dy * Math.sin(R), H / 2 + dx * Math.sin(R) + dy * Math.cos(R)];
};
const WHEELS = [
  { c: map([440, 621]), d: 182 }, // rear
  { c: map([1333, 636]), d: 132 }, // front
].map(({ c, d }) => ({ cx: c[0], cy: c[1], d }));
const FRAME = `translate(${W / 2} ${H / 2}) rotate(-3.3) translate(-789 -425)`;
const IMG = "/taxi/taxi.webp";

function Wheel({ cx, cy, d, rot, blur }) {
  const left = ((cx - d / 2) / W) * 100;
  const top = ((cy - d / 2) / H) * 100;
  return (
    <>
      <motion.div
        aria-hidden
        className="absolute rounded-full will-change-transform"
        style={{
          left: `${left}%`, top: `${top}%`, width: `${(d / W) * 100}%`, aspectRatio: "1",
          backgroundImage: `url(${IMG})`, backgroundRepeat: "no-repeat",
          backgroundSize: `${(W / d) * 100}% auto`,
          backgroundPosition: `${((cx - d / 2) / (W - d)) * 100}% ${((cy - d / 2) / (H - d)) * 100}%`,
          rotate: rot,
        }}
      />
      {/* motion blur: a soft metallic disc fades in when the wheels spin fast */}
      <motion.div
        aria-hidden
        className="absolute rounded-full"
        style={{
          left: `${left}%`, top: `${top}%`, width: `${(d / W) * 100}%`, aspectRatio: "1", opacity: blur,
          background: "radial-gradient(circle, rgba(170,178,186,.95) 0%, rgba(120,128,136,.9) 55%, rgba(50,54,60,.35) 100%)",
        }}
      />
    </>
  );
}

export default function Taxi({ wheel, brake, blur, beam }) {
  return (
    <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
      {/* shadow + headlight beam (behind the car) */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <radialGradient id="tx-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#000" stopOpacity=".7" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          <linearGradient id="tx-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff6d0" stopOpacity=".9" /><stop offset="1" stopColor="#fff6d0" stopOpacity="0" /></linearGradient>
        </defs>
        <g transform={FRAME}>
          <ellipse cx="790" cy="728" rx="780" ry="34" fill="url(#tx-shadow)" />
          <motion.path d="M1500 440 L3400 330 L3400 640 L1500 480 Z" fill="url(#tx-beam)" style={{ opacity: beam }} />
        </g>
      </svg>

      <img src={IMG} alt="Innova Crysta taxi" width={W} height={H} draggable={false} className="absolute inset-0 h-full w-full select-none" />

      {WHEELS.map((w, i) => <Wheel key={i} {...w} rot={wheel} blur={blur} />)}

      {/* taxi dressing: luggage, roof lamp, door lettering, brake light */}
      <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          <linearGradient id="tx-tarp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a5a78" /><stop offset="1" stopColor="#1f2937" /></linearGradient>
          <radialGradient id="tx-tail" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ff6a55" /><stop offset="1" stopColor="#ff1a00" stopOpacity="0" /></radialGradient>
        </defs>
        <g transform={FRAME}>
        {/* hide the mirrored brand text on the roof rail */}
        <rect x="284" y="60" width="74" height="18" fill="#16181b" transform="rotate(5.8 321 69)" />
        {/* roof carrier + luggage */}
        <g transform="rotate(5.8 470 64)">
          <path d="M350 62 L600 62" stroke="#25292f" strokeWidth="5" strokeLinecap="round" />
          <path d="M365 62 V50 M430 62 V50 M500 62 V50 M580 62 V50" stroke="#16181b" strokeWidth="4" />
          <path d="M352 52 Q348 4 388 0 L520 -2 Q566 -2 570 52 Z" fill="url(#tx-tarp)" />
          <path d="M360 46 Q360 14 392 8 L516 6" stroke="#7388b0" strokeWidth="2" fill="none" opacity=".6" />
          <rect x="578" y="22" width="68" height="30" rx="9" fill="#8a2f2a" />
          <rect x="578" y="22" width="68" height="9" rx="5" fill="#bb4a41" opacity=".75" />
          <path d="M404 0 V54 M470 -2 V54 M612 22 V54" stroke="#e8d9a0" strokeWidth="3" opacity=".9" />
        </g>
        {/* roof TAXI lamp */}
        <g transform="rotate(5.8 735 84)">
          <rect x="664" y="62" width="142" height="34" rx="7" fill="#f6c21a" stroke="#8a6a00" strokeWidth="2" />
          <rect x="664" y="62" width="142" height="11" rx="5" fill="#fff" opacity=".5" />
          <text x="735" y="88" textAnchor="middle" fontSize="23" fontWeight="800" fill="#1a1400" fontFamily="system-ui, sans-serif" letterSpacing="5">TAXI</text>
          <rect x="682" y="94" width="10" height="7" fill="#222" /><rect x="778" y="94" width="10" height="7" fill="#222" />
        </g>
        {/* door lettering */}
        <text x="600" y="505" transform="rotate(5.8 600 505)" fontSize="24" fontWeight="800" fill="#1b2a44" opacity=".78" letterSpacing="4" fontFamily="system-ui, sans-serif" style={{ mixBlendMode: "multiply" }}>HARIDWAR CAR RENTAL</text>
        {/* brake light glow */}
        <motion.circle cx="124" cy="282" r="62" fill="url(#tx-tail)" style={{ opacity: brake }} />
        <motion.rect x="94" y="256" width="52" height="52" rx="14" fill="#ff3a2a" style={{ opacity: brake, mixBlendMode: "screen" }} />
        </g>
      </svg>
    </div>
  );
}
