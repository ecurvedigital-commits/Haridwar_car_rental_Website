"use client";
import { motion } from "framer-motion";

// fixed values (no Math.random) so server and client markup match
const PETALS = Array.from({ length: 18 }, (_, i) => ({
  x: ((i * 37) % 100) / 100 - 0.5, delay: ((i * 13) % 10) / 14, dur: 1.9 + ((i * 7) % 10) / 9,
  drift: ((i * 29) % 40) - 20, spin: 160 + ((i * 53) % 300), size: 5 + (i % 3) * 1.5, color: ["#ff9f1c", "#ffbf3c", "#f2542d"][i % 3],
}));

/** One-shot welcome when the taxi halts: rings on the road and a shower of marigold petals. Origin = road under the car. */
export default function ArrivalFx({ carW }) {
  return (
    <>
      {[0, 0.22].map((delay) => (
        <motion.span
          key={delay} className="absolute rounded-[50%] border-2 border-gold"
          style={{ width: carW * 1.5, height: carW * 0.16, left: -carW * 0.75, top: -carW * 0.08 }}
          initial={{ scale: 0.4, opacity: 0.9 }} animate={{ scale: 1.25, opacity: 0 }} transition={{ duration: 1.1, delay, ease: "easeOut" }}
        />
      ))}
      {PETALS.map((p, i) => (
        <motion.span
          key={i} className="absolute" style={{ left: p.x * carW * 1.9, top: 0, width: p.size, height: p.size * 0.72, background: p.color, borderRadius: "70% 10% 70% 10%" }}
          initial={{ y: -150, x: 0, rotate: 0, opacity: 0 }}
          animate={{ y: 2, x: p.drift, rotate: p.spin, opacity: [0, 1, 1, 0] }}
          transition={{ duration: p.dur, delay: p.delay, ease: "linear", opacity: { duration: p.dur + 0.9, delay: p.delay, times: [0, 0.08, 0.75, 1] } }}
        />
      ))}
    </>
  );
}
