// Seamlessly repeating SVG landscape tiles (all waves use integer frequencies => periodic).
export const TILE_W = 1600;

const uri = (svg) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

function ridgePath(W, H, base, waves, sharp = false) {
  let d = `M0 ${H} `;
  for (let x = 0; x <= W; x += 8) {
    let y = base;
    for (const [f, a, ph] of waves) {
      const s = Math.sin((2 * Math.PI * f * x) / W + ph);
      y += sharp ? -a * (1 - Math.abs(s)) : a * s;
    }
    d += `L${x} ${y.toFixed(1)} `;
  }
  return d + `L${W} ${H} Z`;
}

function pine(x, base, h, w) {
  const t = h / 4;
  let p = "";
  for (let k = 0; k < 4; k++) {
    const top = base - h + k * t * 0.85;
    const half = (w / 2) * (0.35 + k * 0.22);
    p += `M${x} ${top} L${x + half} ${top + t * 1.35} L${x - half} ${top + t * 1.35} Z `;
  }
  p += `M${x - 1.5} ${base - 4} h3 v6 h-3 Z`;
  return p;
}

function rand(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

function pines(W, base, count, hMin, hMax, seed) {
  const r = rand(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = (i + r() * 0.8) * (W / count);
    const h = hMin + r() * (hMax - hMin);
    for (const off of [-W, 0, W]) d += pine(x + off, base, h, h * 0.42);
  }
  return d;
}

const H = 420;

export const FAR = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${H}" viewBox="0 0 ${TILE_W} ${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".22" stop-color="#eaf2fb"/>
    <stop offset=".42" stop-color="#9fb5cf"/><stop offset="1" stop-color="#7f9bb8"/></linearGradient></defs>
  <path fill="url(#g)" d="${ridgePath(TILE_W, H, 330, [[2, 60, 0.4], [3, 70, 1.7], [5, 36, 2.6], [7, 16, 0.9]], true)}"/></svg>`
);

export const MID = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${H}" viewBox="0 0 ${TILE_W} ${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7b9db5"/><stop offset="1" stop-color="#4f7a82"/></linearGradient></defs>
  <path fill="url(#g)" opacity=".92" d="${ridgePath(TILE_W, H, 290, [[2, 38, 2.2], [4, 26, 0.3], [6, 14, 1.4], [9, 6, 3]])}"/></svg>`
);

export const PINES = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${H}" viewBox="0 0 ${TILE_W} ${H}">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#2f6552"/><stop offset="1" stop-color="#1b4034"/></linearGradient></defs>
  <path fill="url(#g)" d="${ridgePath(TILE_W, H, 330, [[3, 24, 0.6], [5, 14, 2.1], [8, 6, 1]])}"/>
  <path fill="#244e3f" d="${pines(TILE_W, 350, 26, 70, 130, 17)}"/></svg>`
);

export const NEAR = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${H}" viewBox="0 0 ${TILE_W} ${H}">
  <rect y="372" width="${TILE_W}" height="48" fill="#12302a"/>
  <path fill="#0f2a24" d="${pines(TILE_W, 380, 14, 140, 250, 5)}"/>
  <path fill="#173a31" d="${pines(TILE_W, 380, 10, 90, 160, 9)}"/></svg>`
);

// km stones + roadside posts (sparse)
export const POSTS = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="80" viewBox="0 0 ${TILE_W} 80">
  ${[120, 520, 940, 1330]
    .map(
      (x) => `<g transform="translate(${x} 0)"><rect x="-1.5" y="30" width="3" height="50" fill="#9aa3ad"/>
  <rect x="-13" y="16" width="26" height="18" rx="2" fill="#f4f4f1" stroke="#2a2f36" stroke-width="1.4"/>
  <rect x="-13" y="16" width="26" height="6" rx="2" fill="#e24a3b"/></g>`
    )
    .join("")}
  ${[300, 720, 1120, 1480]
    .map((x) => `<g transform="translate(${x} 0)"><rect x="-1" y="46" width="2" height="34" fill="#cfd5db"/><rect x="-1" y="46" width="2" height="8" fill="#e24a3b"/></g>`)
    .join("")}</svg>`
);

// foreground grass / rocks (in front of the car)
export const GRASS = uri(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="90" viewBox="0 0 ${TILE_W} 90">
  <path fill="#0b1f1a" d="${ridgePath(TILE_W, 90, 38, [[11, 7, 0.5], [17, 5, 2], [29, 3, 1]])}"/></svg>`
);

// oncoming traffic (faces left) – shown only while the taxi is moving
const wheel = (x) => `<circle cx="${x}" cy="56" r="7.5" fill="#111"/><circle cx="${x}" cy="56" r="3.2" fill="#9aa3ad"/>`;
const car = (x, c) => `<g><path d="M${x} 56 L${x} 42 Q${x + 2} 36 ${x + 14} 34 L${x + 28} 20 Q${x + 33} 16 ${x + 40} 16 L${x + 62} 16 Q${x + 68} 17 ${x + 72} 24 L${x + 80} 36 Q${x + 84} 40 ${x + 84} 46 L${x + 84} 56Z" fill="${c}"/><path d="M${x + 32} 22 L${x + 40} 20 L${x + 52} 20 L${x + 52} 34 L${x + 22} 34Z M${x + 56} 20 L${x + 64} 20 Q${x + 68} 21 ${x + 71} 27 L${x + 74} 34 L${x + 56} 34Z" fill="#1d2a36"/>${wheel(x + 20)}${wheel(x + 64)}<rect x="${x}" y="42" width="5" height="5" fill="#ffe9a8"/></g>`;
const truck = (x, c, d) => `<g><rect x="${x + 46}" y="8" width="120" height="44" rx="3" fill="${d}"/><path d="M${x} 56 L${x} 36 L${x + 8} 22 Q${x + 12} 18 ${x + 20} 18 L${x + 44} 18 L${x + 44} 56Z" fill="${c}"/><rect x="${x + 6}" y="24" width="16" height="12" fill="#1d2a36"/><rect x="${x + 46}" y="48" width="120" height="5" fill="#333"/>${wheel(x + 20)}${wheel(x + 100)}${wheel(x + 140)}<rect x="${x}" y="42" width="4" height="5" fill="#ffe9a8"/></g>`;
const bus = (x, c) => `<g><rect x="${x}" y="12" width="176" height="44" rx="6" fill="${c}"/><rect x="${x + 8}" y="19" width="160" height="14" rx="2" fill="#1d2a36"/>${[0, 1, 2, 3, 4, 5, 6].map((k) => `<rect x="${x + 12 + k * 22}" y="19" width="2" height="14" fill="${c}"/>`).join("")}<rect x="${x}" y="44" width="176" height="4" fill="rgba(255,255,255,.7)"/>${wheel(x + 30)}${wheel(x + 140)}<rect x="${x}" y="40" width="4" height="5" fill="#ffe9a8"/></g>`;
export const TRAFFIC = uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="70" viewBox="0 0 ${TILE_W} 70">${car(120, "#d94141")}${truck(520, "#2f6fd1", "#f08a1c")}${car(930, "#f2f2f0")}${bus(1250, "#e0b020")}</svg>`);
