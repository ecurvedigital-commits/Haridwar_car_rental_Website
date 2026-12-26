"use client";
import { useId } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

// Head-and-shoulders characters, drawn facing the viewer in a 240 x 300 box.
const LOOKS = {
  driver: { skin: ["#c98d62", "#a86c45"], hair: "#1b1511", style: "topi", top: "#7fa6c4", collar: true, badge: true, moustache: true },
  rajesh: { skin: ["#d9a077", "#b87a52"], hair: "#2a2320", style: "short", top: "#35506b", collar: true, glasses: true, moustache: true },
  priya: { skin: ["#e3b08a", "#c58a62"], hair: "#1e1512", style: "long", top: "#0f8a7e", woman: true },
  amit: { skin: ["#d29a70", "#ae734b"], hair: "#1a1411", style: "short", top: "#d9803a", collar: true },
  sunita: { skin: ["#d7a077", "#b57a54"], hair: "#2a1d18", style: "veil", top: "#b3264f", woman: true },
  vikram: { skin: ["#c98f66", "#a56b45"], hair: "#17110e", style: "short", top: "#4b5a3a", beard: true },
};

const HAIR = {
  short: "M67 100 Q58 34 120 29 Q182 34 173 100 Q169 84 163 74 Q146 60 116 65 Q90 62 78 74 Q71 84 67 100 Z",
  topi: "M67 104 Q66 78 74 66 H166 Q174 78 173 104 Q168 88 164 78 H76 Q72 88 67 104 Z",
  parted: "M69 108 Q64 42 120 38 Q176 42 171 108 Q164 72 120 53 Q76 72 69 108 Z",
};

// how far each letter opens the mouth, and how wide
const OPEN = { a: 1, e: 0.55, i: 0.4, o: 0.8, u: 0.5, y: 0.4, m: 0, b: 0, p: 0, " ": 0.05, ",": 0, ".": 0 };
const ROUND = { o: 1, u: 1, w: 1 };

function Mouth({ id, text, chars, speaking }) {
  const letter = (c) => (speaking ? text[Math.floor(c)]?.toLowerCase() ?? "." : ".");
  const open = useSpring(useTransform(chars, (c) => OPEN[letter(c)] ?? 0.2), { stiffness: 700, damping: 38 });
  const round = useSpring(useTransform(chars, (c) => ROUND[letter(c)] ?? 0), { stiffness: 500, damping: 40 });
  const d = useTransform([open, round], ([o, r]) => {
    const w = 17 - r * 7, m = Math.max(0, o);
    return `M${120 - w} 139 Q120 ${140 - m * 5} ${120 + w} 139 Q120 ${148 + m * 26} ${120 - w} 139 Z`;
  });
  return (
    <g>
      <clipPath id={`${id}m`}><motion.path d={d} /></clipPath>
      <motion.path d={d} fill="#4a1512" stroke="#9c4a3c" strokeWidth="2.6" strokeLinejoin="round" />
      <g clipPath={`url(#${id}m)`}><rect x="102" y="134" width="36" height="9.5" rx="2" fill="#fff" /><ellipse cx="120" cy="161" rx="11" ry="6" fill="#c4574f" /></g>
    </g>
  );
}

function Hand({ skin, sleeve }) {
  return (
    <g>
      <path d="M178 330 L186 262 H214 L226 330 Z" fill={sleeve} /><path d="M185 262 H215 V270 H184 Z" fill="#000" opacity=".15" />
      <g fill={skin}>
        <path d="M188 264 V236 Q188 226 200 226 Q213 226 213 236 V264 Z" />
        {[[188, 206], [194.6, 200], [201.2, 202], [207.8, 208]].map(([x, y]) => <rect key={x} x={x} y={y} width="5.8" height="34" rx="2.9" />)}
        <rect x="176" y="226" width="7" height="25" rx="3.5" transform="rotate(-34 180 240)" />
      </g>
      <path d="M194 236 V230 M200.8 235 V229 M207.4 236 V230" stroke="#000" strokeOpacity=".18" strokeWidth="1" />
    </g>
  );
}

function Person({ look, text = "", chars, speaking = false, delay = 0 }) {
  const id = useId();
  const l = LOOKS[look], line = "#6b3f28";
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1"><stop offset=".2" stopColor={l.skin[0]} /><stop offset="1" stopColor={l.skin[1]} /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset="1" stopColor="#000" stopOpacity=".22" /></linearGradient>
      </defs>

      {/* behind the head */}
      {l.style === "long" && <path d="M62 110 Q48 27 120 26 Q192 27 178 110 L188 226 Q164 240 154 206 H86 Q76 240 52 226 Z" fill={l.hair} />}
      {l.style === "veil" && <path d="M54 118 Q40 14 120 13 Q200 14 186 118 L204 262 H36 Z" fill="#cf3a63" />}

      {/* body, breathing */}
      <motion.g animate={{ y: [0, -2, 0] }} transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut", delay }}>
        <path d="M18 330 Q16 228 76 210 L102 198 H138 L164 210 Q224 228 222 330 Z" fill={l.top} />
        <path d="M18 330 Q16 228 76 210 L102 198 H138 L164 210 Q224 228 222 330 Z" fill={`url(#${id}t)`} />
        <path d="M101 152 H139 V202 Q120 226 101 202 Z" fill={l.skin[1]} />
        {l.collar && <><path d="M100 194 L120 222 L104 240 L84 206 Z M140 194 L120 222 L136 240 L156 206 Z" fill={l.top} stroke="#000" strokeOpacity=".22" /><path d="M120 224 V330" stroke="#000" strokeOpacity=".2" strokeWidth="1.5" /></>}
        {l.badge && <g><path d="M96 214 L82 266" stroke="#d8a94e" strokeWidth="4" /><rect x="62" y="260" width="42" height="28" rx="4" fill="#fff" /><rect x="67" y="266" width="12" height="15" rx="2" fill="#a86c45" /><path d="M84 269 H99 M84 275 H96" stroke="#35506b" strokeWidth="2.4" /></g>}
        {l.style === "priya" || l.style === "long" ? <path d="M92 204 Q120 250 148 204" fill={l.skin[1]} stroke="#e8b84a" strokeWidth="3" /> : null}
        {l.style === "veil" && <path d="M54 118 Q58 190 96 212 Q150 262 214 300 L216 330 H24 L34 250 Q40 180 54 118 Z M186 118 Q184 180 150 210 L206 262 Z" fill="#cf3a63" stroke="#f0c25c" strokeWidth="3" />}
      </motion.g>

      {/* head: nods while talking */}
      <motion.g
        style={{ transformOrigin: "120px 170px", transformBox: "view-box" }}
        animate={speaking ? { rotate: [0, 2.4, -1.8, 1.2, 0], y: [0, 2, -1, 1.5, 0] } : { rotate: 0, y: 0 }}
        transition={speaking ? { duration: 2.6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.4 }}
      >
        <ellipse cx="69" cy="106" rx="8" ry="13" fill={l.skin[1]} /><ellipse cx="171" cy="106" rx="8" ry="13" fill={l.skin[1]} />
        <path d="M71 92 Q71 40 120 40 Q169 40 169 92 Q169 130 150 152 Q136 168 120 168 Q104 168 90 152 Q71 130 71 92 Z" fill={`url(#${id}s)`} />
        <ellipse cx="90" cy="124" rx="11" ry="7" fill="#e0644a" opacity=".16" /><ellipse cx="150" cy="124" rx="11" ry="7" fill="#e0644a" opacity=".16" />
        {l.beard && <path d="M71 102 Q74 134 90 154 Q104 171 120 171 Q136 171 150 154 Q166 134 169 102 Q163 126 148 131 Q134 124 120 128 Q106 124 92 131 Q77 126 71 102 Z" fill={l.hair} opacity=".92" />}

        {/* brows lift on emphasis */}
        <motion.g animate={speaking ? { y: [0, -3, 0, 0, -2, 0] } : { y: 0 }} transition={speaking ? { duration: 3.1, repeat: Infinity } : { duration: 0.3 }} stroke={l.hair} strokeWidth={l.woman ? 3 : 5} strokeLinecap="round" fill="none">
          <path d="M87 86 Q99 79 110 85" /><path d="M130 85 Q141 79 153 86" />
        </motion.g>
        <g className="blink" style={{ animationDelay: `${delay}s` }}>
          {[99, 141].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="102" rx="10" ry="7" fill="#fff" /><circle cx={x} cy="102" r="5.6" fill="#4a2c1a" /><circle cx={x} cy="102" r="2.8" fill="#120b07" /><circle cx={x + 2} cy="99.6" r="1.6" fill="#fff" />
              <path d={`M${x - 11} 101 Q${x} 91 ${x + 11} 101`} fill="none" stroke="#1d120c" strokeWidth={l.woman ? 3.2 : 2.2} strokeLinecap="round" />
            </g>
          ))}
        </g>
        {l.glasses && <g fill="#fff" fillOpacity=".12" stroke="#20262c" strokeWidth="3"><rect x="82" y="90" width="33" height="25" rx="9" /><rect x="125" y="90" width="33" height="25" rx="9" /><path d="M115 99 Q120 95 125 99 M82 98 L70 95 M158 98 L170 95" fill="none" /></g>}
        <path d="M118 104 Q116 116 111 121 Q113 127 120 126 Q127 127 129 121" fill="none" stroke={line} strokeOpacity=".55" strokeWidth="2.2" strokeLinecap="round" />
        <Mouth id={id} text={text} chars={chars} speaking={speaking} />
        {l.moustache && <path d="M95 136 Q106 126 120 130 Q134 126 145 136 Q132 138 120 135 Q108 138 95 136 Z" fill={l.hair} />}

        {l.style === "topi" ? (
          <>
            <path d={HAIR.topi} fill={l.hair} />
            <path d="M70 74 Q72 26 104 20 Q158 12 170 74 Q120 60 70 74 Z" fill="#3b4148" /><path d="M70 74 Q120 60 170 74 L169 62 Q120 48 71 62 Z" fill="#a5342c" /><path d="M71 66 Q120 52 169 66" stroke="#e8b84a" strokeWidth="2" fill="none" />
          </>
        ) : <path d={l.woman ? HAIR.parted : HAIR.short} fill={l.hair} />}
        {l.style === "veil" && <path d="M54 122 Q40 14 120 13 Q200 14 186 122 Q178 38 120 34 Q62 38 54 122 Z" fill="#cf3a63" stroke="#f0c25c" strokeWidth="3" />}
        {l.woman && <><circle cx="120" cy="80" r="3.4" fill="#c81e3a" /><circle cx="69" cy="122" r="4" fill="#e8b84a" /><circle cx="171" cy="122" r="4" fill="#e8b84a" /></>}
      </motion.g>

      {/* hand comes up while talking */}
      <motion.g initial={false} animate={{ y: speaking ? 0 : 130 }} transition={{ type: "spring", stiffness: 120, damping: 17 }}>
        <motion.g style={{ transformOrigin: "202px 320px", transformBox: "view-box" }} animate={speaking ? { rotate: [-4, 7, -2, 5, -4] } : { rotate: 0 }} transition={speaking ? { duration: 2.9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.3 }}>
          <Hand skin={l.skin[0]} sleeve={l.top} />
        </motion.g>
      </motion.g>
    </g>
  );
}

/** `look` is a key of LOOKS, or "couple" for Priya with Amit behind her. A real `photo` replaces the drawing. */
export default function Portrait({ look, photo, name, ...talk }) {
  if (photo) return (
    <span className="relative mx-auto mb-6 block aspect-square w-4/5">
      {talk.speaking && <span className="ring-gold absolute inset-0 rounded-full" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo} alt={name} className={`h-full w-full rounded-full border-4 object-cover transition ${talk.speaking ? "scale-105 border-gold" : "border-white"}`} />
    </span>
  );
  return (
    <svg viewBox="0 0 240 300" className="block w-full" aria-hidden="true">
      {look === "couple" ? (
        <>
          <g transform="translate(-34 16) scale(.86)"><Person look="amit" chars={talk.chars} delay={1.3} /></g>
          <g transform="translate(44 34) scale(.9)"><Person look="priya" {...talk} delay={0.4} /></g>
        </>
      ) : <Person look={look} {...talk} />}
    </svg>
  );
}
