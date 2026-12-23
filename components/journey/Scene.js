// Tiny illustrated postcards for roadside landmark boards.
const SKY = { falls: ["#9bd1ff", "#e9f7ff"], temple: ["#ffb26b", "#ffe9c9"], lake: ["#8fc3ff", "#dff0ff"], city: ["#b7c8ff", "#eef1ff"], forest: ["#a8e08a", "#effbe0"], river: ["#93d5e6", "#e5f8fb"], bridge: ["#a7c7ff", "#eaf1ff"], peak: ["#9cc4ff", "#f1f7ff"], cave: ["#8fb0a0", "#d9ece2"], rafting: ["#88cfff", "#e2f5ff"] };

const Pines = ({ x = 0, s = 1, c = "#1f5a46" }) => (
  <g transform={`translate(${x} 0) scale(${s})`} fill={c}>
    <path d="M10 44 L18 22 L26 44Z M13 34 L18 16 L23 34Z M15 26 L18 10 L21 26Z" />
  </g>
);

export default function Scene({ kind, id }) {
  const [a, b] = SKY[kind] || SKY.forest;
  const g = `sc-${id}`;
  return (
    <svg viewBox="0 0 120 70" className="block h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
        <linearGradient id={`${g}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#bfe6ff" /></linearGradient>
      </defs>
      <rect width="120" height="70" fill={`url(#${g})`} />
      <circle cx="98" cy="14" r="7" fill="#fff6c8" opacity=".9" />
      {/* distant mountains */}
      <path d="M0 46 L22 22 L38 40 L58 16 L84 44 L104 28 L120 42 L120 70 L0 70Z" fill="#9db4cf" opacity=".85" />
      <path d="M22 22 L28 29 L22 27 L17 30Z M58 16 L65 26 L58 23 L52 27Z" fill="#fff" />

      {kind === "falls" && (<>
        <path d="M0 48 L120 48 L120 70 L0 70Z" fill="#2c6a52" />
        <path d="M40 20 L78 20 L80 48 L38 48Z" fill="#5d7a6a" />
        <path d="M52 22 L66 22 L68 50 L50 50Z" fill={`url(#${g}w)`} />
        <ellipse cx="59" cy="52" rx="16" ry="4" fill="#e9f8ff" opacity=".9" />
        <Pines x={4} /><Pines x={92} s={1.1} />
      </>)}
      {kind === "temple" && (<>
        <path d="M0 52 L120 52 L120 70 L0 70Z" fill="#3a7a58" />
        <rect x="44" y="34" width="32" height="18" fill="#f1d6a1" /><path d="M40 34 L60 14 L80 34Z" fill="#e0733a" />
        <rect x="56" y="8" width="2" height="8" fill="#a35a1a" /><path d="M58 8 L66 11 L58 14Z" fill="#e11d48" />
        <rect x="55" y="40" width="10" height="12" rx="5" fill="#7a3b12" />
        <Pines x={8} /><Pines x={88} />
      </>)}
      {kind === "lake" && (<>
        <path d="M0 44 L120 44 L120 70 L0 70Z" fill="#3e8fd1" />
        <path d="M10 52 H50 M60 58 H108 M24 64 H70" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
        <path d="M70 52 q8 -8 16 0 l-4 5 h-8Z" fill="#e11d48" />
        <Pines x={0} /><Pines x={100} />
      </>)}
      {kind === "city" && (<>
        <rect y="50" width="120" height="20" fill="#5b6470" />
        {[[6, 22], [26, 30], [74, 34], [94, 24]].map(([x, h], i) => <rect key={i} x={x} y={50 - h} width="16" height={h} fill={i % 2 ? "#e8dcc4" : "#d9c4a0"} />)}
        <rect x="56" y="22" width="8" height="28" fill="#8b6b3e" /><circle cx="60" cy="26" r="3.4" fill="#fff" stroke="#333" strokeWidth=".6" />
      </>)}
      {kind === "forest" && (<>
        <rect y="48" width="120" height="22" fill="#2f6b3c" />
        {[0, 18, 36, 54, 72, 90, 104].map((x, i) => <Pines key={x} x={x} s={1 + (i % 3) * 0.12} c={i % 2 ? "#1c5240" : "#256b4f"} />)}
      </>)}
      {kind === "river" && (<>
        <rect y="46" width="120" height="24" fill="#3aa6c2" />
        <path d="M0 52 Q30 46 60 54 T120 50 M0 62 Q40 56 80 64 T120 60" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" fill="none" />
        <path d="M0 46 L30 38 L40 46Z M80 46 L100 36 L120 46Z" fill="#2c6a52" />
      </>)}
      {kind === "bridge" && (<>
        <rect y="48" width="120" height="22" fill="#3a9ec0" />
        <path d="M8 40 L112 40" stroke="#444" strokeWidth="2" /><rect x="8" y="26" width="3" height="24" fill="#555" /><rect x="109" y="26" width="3" height="24" fill="#555" />
        <path d="M9 28 Q60 44 111 28" stroke="#666" strokeWidth="1.4" fill="none" />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${18 + i * 9} ${30 + Math.abs(5 - i) * 0 + (i < 5 ? i : 9 - i) * 0.4 + 6} V40`} stroke="#777" strokeWidth=".8" />)}
      </>)}
      {kind === "peak" && (<>
        <path d="M0 40 L30 12 L52 36 L78 8 L120 44 L120 70 L0 70Z" fill="#7f9fbd" />
        <path d="M30 12 L38 22 L30 20 L22 24Z M78 8 L88 22 L78 19 L69 24Z" fill="#fff" />
        <rect y="52" width="120" height="18" fill="#3b7a4b" /><Pines x={10} /><Pines x={90} />
      </>)}
      {kind === "cave" && (<>
        <path d="M0 40 L30 20 L90 22 L120 40 L120 70 L0 70Z" fill="#6d7a6a" />
        <path d="M36 62 Q36 30 60 30 Q84 30 84 62Z" fill="#1c241f" />
        <path d="M48 70 Q58 52 70 70" fill="#8fd3ee" /><path d="M50 66 Q60 58 68 66" stroke="#fff" strokeWidth="1.2" fill="none" />
        <Pines x={2} /><Pines x={96} />
      </>)}
      {kind === "rafting" && (<>
        <rect y="42" width="120" height="28" fill="#2f9cc8" />
        <path d="M0 50 Q20 44 40 52 T80 50 T120 52 M0 62 Q30 56 60 64 T120 60" stroke="#fff" strokeOpacity=".7" strokeWidth="2" fill="none" />
        <path d="M40 48 q18 10 40 0 l-4 8 h-32Z" fill="#ff7a1a" /><circle cx="52" cy="44" r="3" fill="#ffd9b0" /><circle cx="62" cy="43" r="3" fill="#ffd9b0" /><circle cx="72" cy="44" r="3" fill="#ffd9b0" />
      </>)}
    </svg>
  );
}
