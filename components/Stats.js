"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, animate } from "framer-motion";

const STATS = [
  { to: 1500, suffix: "+", label: "Happy travellers" },
  { to: 4.9, decimals: 1, suffix: "/5", label: "Average rating" },
  { to: 6, suffix: "", label: "Destinations covered" },
  { to: 24, suffix: "×7", label: "Pickup & support" },
];

function Count({ to, decimals = 0, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  const text = decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString("en-IN");
  return <span ref={ref}>{text}<span className="text-gold">{suffix}</span></span>;
}

export default function Stats() {
  return (
    <section className="bg-ink py-14 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-y-10 px-5 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <div key={s.label} className={`px-4 text-center ${i > 0 ? "lg:border-l lg:border-white/10" : ""} ${i === 2 ? "max-lg:border-t-0" : ""}`}>
            <p className="font-display text-4xl font-medium tabular-nums sm:text-5xl"><Count {...s} /></p>
            <p className="mt-2 text-[12px] font-medium uppercase tracking-[0.2em] text-white/50">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
