"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

// Everyone is drawn facing right in a 44 x 130 box, feet on y = 128, head centred on (22, HEAD_Y).
export const PERSON = { w: 44, h: 130 };
const SKIN = { driver: "#a8714a", father: "#b67c52", mother: "#c98f66", child: "#c08759", elder: "#a9744f" };
const HAIR = { driver: "#17130f", father: "#1d1712", mother: "#1a1210", child: "#211812", elder: "#d9d6d0" };
const TOP = { driver: "#eef1f4", father: "#2f6fa8", mother: "#c2255c", child: "#f08c2e", elder: "#efe6d2" };

/** Head and neck, centred on 0,0. Used standing outside and behind the car windows. */
export function Head({ kind }) {
  const skin = SKIN[kind], hair = HAIR[kind];
  return (
    <g>
      <path d="M-3.4 5 H3 V14 H-3.4 Z" fill={skin} />
      <path d="M-3.4 8 Q1 11 3 8 V11 H-3.4 Z" fill="#000" opacity=".18" />
      {kind === "mother" && <path d="M-6 -6 Q-13 -1 -10 9 Q-8 14 -4 12 Z" fill={hair} />}
      <path d="M-6.4 -2 Q-6 -8.6 0.4 -8.6 Q6.8 -8.4 6.8 -2 L8.4 1.2 L6.8 2 Q6.8 8.6 1.4 8.8 Q-5.6 8.4 -6.4 -2 Z" fill={skin} />
      <path d="M-7 2 Q-9 -10 0 -10.4 Q7.4 -10.4 7.2 -4.4 Q2 -6.2 -2 -4.6 Q-3 -1 -4 2.4 Z" fill={hair} />
      <ellipse cx="-2.6" cy="1.4" rx="1.4" ry="2.1" fill={skin} stroke="#000" strokeOpacity=".2" strokeWidth=".5" />
      <circle cx="4.3" cy="-.6" r=".9" fill="#17110d" />
      <path d="M3.4 4.9 Q5 5.8 6.2 4.6" stroke="#6d2f24" strokeWidth=".9" fill="none" strokeLinecap="round" />
      {(kind === "father" || kind === "driver") && <path d="M3.4 3.5 Q5.4 2.6 7 3.7" stroke={hair} strokeWidth="1.3" fill="none" />}
      {kind === "elder" && <path d="M1 5.4 Q5 3.4 7 4 Q7 9.6 1.4 9.8 Q-1 9 1 5.4 Z" fill={hair} />}
      {kind === "mother" && <circle cx="6.1" cy="-3.4" r=".8" fill="#c81e3a" />}
    </g>
  );
}

/** Head and shoulders for the seats. */
export function Seated({ kind }) {
  return (
    <g>
      <path d="M-15 40 Q-16 15 -5 12 Q0 14 4 12 Q15 15 14 40 Z" fill={TOP[kind]} />
      <Head kind={kind} />
    </g>
  );
}

function Leg({ x, top, color, shoe, back }) {
  return (
    <g className={back ? "leg leg-back" : "leg"}>
      <path d={`M${x - 4} ${top} H${x + 4} L${x + 3} 124 H${x - 3} Z`} fill={color} />
      {back && <path d={`M${x - 4} ${top} H${x + 4} L${x + 3} 124 H${x - 3} Z`} fill="#000" opacity=".25" />}
      <path d={`M${x - 3.4} 123 H${x + 3} Q${x + 8} 125 ${x + 7.4} 128 H${x - 3.4} Z`} fill={shoe} />
    </g>
  );
}

function Figure({ kind }) {
  if (kind === "mother") return (
    <g>
      <path d="M15 124 h8 q4 2 4 4 h-12 z" fill="#7a4a24" />
      <path d="M14 66 Q8 96 9 125 H34 Q34 94 29 66 Z" fill="#c2255c" />
      <path d="M9.2 119 H34 V125 H9 Z" fill="#e8b84a" />
      <path d="M18 70 Q14 98 16 119 M24 70 Q25 98 26 119" stroke="#8c1740" strokeWidth="1.1" fill="none" />
      <path d="M13 41 Q21 36 29 41 L30 68 H13 Z" fill="#8c1740" />
      <path d="M12 42 Q16 37 21 38 L31 66 Q22 73 13 68 Z" fill="#d6336c" />
      <path d="M12 42 Q7 66 9 92 L15 90 Q14 62 18 40 Z" fill="#d6336c" /><path d="M9 88 L15 86 V90 L9 92 Z" fill="#e8b84a" />
      <path d="M25 43 Q31 54 29 72" stroke={SKIN.mother} strokeWidth="4.4" fill="none" strokeLinecap="round" />
    </g>
  );
  const pants = { father: "#2b3442", child: "#2d4a6b", elder: "#f3eee2" }[kind];
  const shoe = kind === "child" ? "#e8eaed" : "#3a2618";
  const long = kind === "elder";
  return (
    <g>
      <Leg x={18} top={74} color={pants} shoe={shoe} back />
      <Leg x={24} top={74} color={pants} shoe={shoe} />
      <path d={`M12 43 Q21 36 30 43 L31 ${long ? 100 : 78} H11 Z`} fill={TOP[kind]} />
      <path d={`M12 43 Q9 60 11 ${long ? 100 : 78} H17 Q14 60 17 40 Z`} fill="#000" opacity=".14" />
      {kind === "father" && <path d="M22 40 V78 M12 74 H31" stroke="#1f4d78" strokeWidth="1" />}
      {kind === "child" && <><rect x="6" y="44" width="9" height="24" rx="4" fill="#1f9d8b" /><path d="M11 60 H30 V66 H11 Z" fill="#fff" opacity=".7" /></>}
      {long && <path d="M13 41 Q21 47 29 41 L27 76 H22 L22 48 L16 76 H11 Z" fill="#b5542c" />}
      <path d="M20 45 Q18 58 23 74" stroke={TOP[kind]} strokeWidth="6.4" fill="none" strokeLinecap="round" />
      <path d="M20 45 Q18 58 23 74" stroke="#000" strokeOpacity=".12" strokeWidth="6.4" fill="none" strokeLinecap="round" />
      <circle cx="23.4" cy="76.5" r="3" fill={SKIN[kind]} />
    </g>
  );
}

// at = where they stand (car widths from the car's centre), door = the door they use, k = height
export const PASSENGERS = [
  { kind: "father", at: 0.555, door: -0.02, k: 1, face: 1, delay: 0 },
  { kind: "child", at: 0.655, door: 0.0, k: 0.68, face: -1, delay: 0.14 },
  { kind: "mother", at: 0.475, door: -0.04, k: 0.94, face: 1, delay: 0.28 },
  { kind: "elder", at: -0.5, door: -0.08, k: 0.95, face: 1, delay: 0.2 },
];
export const WALK = 0.95; // s
export const BOARD = WALK + 0.35; // s until the last passenger is seated

function Passenger({ p, out, carW, lift, still }) {
  const first = useRef(true);
  const [walking, setWalking] = useState(false);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (still) return;
    setWalking(true);
    const t = setTimeout(() => setWalking(false), (p.delay + WALK) * 1000);
    return () => clearTimeout(t);
  }, [out, still, p.delay]);

  const h = carW * 0.355 * p.k, w = (h * PERSON.w) / PERSON.h;
  const heading = p.at > p.door ? 1 : -1;
  const face = walking ? (out ? heading : -heading) : p.face;
  const t = still ? { duration: 0 } : {
    x: { duration: WALK, delay: p.delay, ease: "easeInOut" }, y: { duration: WALK, delay: p.delay, ease: "easeInOut" },
    opacity: { duration: 0.2, delay: out ? p.delay : p.delay + WALK - 0.2 },
  };
  return (
    <motion.div
      className="absolute" style={{ left: -w / 2, top: -h * 0.985, width: w }}
      initial={false} transition={t}
      animate={out ? { x: p.at * carW, y: lift, opacity: 1 } : { x: p.door * carW, y: 0, opacity: 0 }}
    >
      <svg viewBox={`0 0 ${PERSON.w} ${PERSON.h}`} className={`block w-full overflow-visible ${walking ? "walking" : ""}`}>
        <ellipse cx="22" cy="128" rx="17" ry="2.6" fill="#000" opacity=".45" />
        <g transform={face < 0 ? `translate(${PERSON.w} 0) scale(-1 1)` : undefined}>
          <Figure kind={p.kind} />
          <g transform={p.kind === "child" ? "translate(21 24) scale(1.35)" : "translate(21 27)"}><Head kind={p.kind} /></g>
        </g>
      </svg>
    </motion.div>
  );
}

/** The family beside the parked car. Origin = the point on the road under the car's centre. */
export default function Passengers({ out, carW, roadDy, still }) {
  return PASSENGERS.map((p) => (
    <Passenger key={p.kind} p={p} out={out} carW={carW} still={still} lift={roadDy(p.at * carW)} />
  ));
}
