import { PLACES } from "@/lib/site";

const NAMES = PLACES.map((p) => p.name);

function Row({ reverse, dur, filled }) {
  return (
    <div className="overflow-hidden">
      <div className="marquee" style={{ "--dur": dur, animationDirection: reverse ? "reverse" : "normal" }}>
        {[0, 1].map((k) => (
          <div key={k} aria-hidden={k === 1} className="flex shrink-0 items-center gap-10 pr-10">
            {NAMES.map((n) => (
              <span key={n} className="flex items-center gap-10">
                <span className={`font-display text-5xl font-medium uppercase tracking-tight sm:text-7xl ${filled ? "text-white/90" : "outline-text"}`}>{n}</span>
                <span className="text-2xl text-gold">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Marquee() {
  return (
    <section aria-label="Destinations we cover" className="space-y-3 overflow-hidden bg-ink pb-16 text-white">
      <Row dur="60s" />
      <Row dur="70s" reverse filled />
    </section>
  );
}
