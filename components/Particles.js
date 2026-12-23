// Floating gold dust / embers. Pure CSS (transform + opacity only) => cheap.
const DOTS = Array.from({ length: 22 }, (_, i) => ({
  l: (i * 37 + 11) % 100,
  s: 2 + ((i * 7) % 4),
  d: 11 + ((i * 5) % 12),
  dl: -((i * 3.7) % 14),
  dx: ((i * 29) % 80) - 40,
}));

export default function Particles({ count = 22, className = "" }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {DOTS.slice(0, count).map((p, i) => (
        <span key={i} className="particle" style={{ left: `${p.l}%`, width: p.s, height: p.s, "--d": `${p.d}s`, "--dx": `${p.dx}px`, animationDelay: `${p.dl}s` }} />
      ))}
    </div>
  );
}
