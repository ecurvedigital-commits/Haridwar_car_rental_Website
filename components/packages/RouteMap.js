"use client";
import { useEffect, useMemo } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { Car } from "lucide-react";
import { TOWNS } from "@/lib/packages";

const W = 440, H = 320, PAD_X = 74, PAD_Y = 38;
const SQUEEZE = Math.cos((30.4 * Math.PI) / 180); // a degree of longitude is shorter than one of latitude here
const flat = (n) => [TOWNS[n][1] * SQUEEZE, -TOWNS[n][0]];
const r1 = (v) => Math.round(v * 10) / 10;

/** Winding road between two points. The same pair always gives the same road, in either direction. */
function winding(a, b, A, B) {
  if (a > b) return winding(b, a, B, A).reverse();
  const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
  const bends = Math.max(1, Math.round(len / 34)), amp = Math.min(5, len * 0.09);
  const steps = bends * 10;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, off = Math.sin(t * Math.PI * 2 * bends) * amp;
    return [A[0] + dx * t - (dy / len) * off, A[1] + dy * t + (dx / len) * off];
  });
}

function layout(pkg) {
  const walks = pkg.plan.filter((d) => d.walk).map((d) => d.walk);
  const names = [...new Set([...pkg.road, ...walks.flat()])];
  const pts = names.map(flat);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min((W - PAD_X * 2) / (x1 - x0), (H - PAD_Y * 2) / (y1 - y0));
  const at = Object.fromEntries(names.map((n, i) => [n, [W / 2 + (pts[i][0] - (x0 + x1) / 2) * k, H / 2 + (pts[i][1] - (y0 + y1) / 2) * k]]));

  const line = [at[pkg.road[0]]], stopAt = [0]; // stopAt[i] = index in `line` of road[i]
  for (let i = 1; i < pkg.road.length; i++) {
    const [a, b] = [pkg.road[i - 1], pkg.road[i]];
    line.push(...winding(a, b, at[a], at[b]).slice(1));
    stopAt.push(line.length - 1);
  }
  const cum = [0];
  for (let i = 1; i < line.length; i++) cum.push(cum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  const total = cum[cum.length - 1];
  const share = cum.map((c) => c / total);
  return {
    at, line, share, total, stops: stopAt.map((i) => share[i]),
    d: `M${line.map((p) => `${r1(p[0])} ${r1(p[1])}`).join("L")}`,
    walks: [...new Map(walks.map((w) => [w[1], w])).values()],
    labels: names.filter((n) => TOWNS[n][2]),
  };
}

const LABEL = { left: [-11, 4, "end"], right: [11, 4, "start"], top: [0, -11, "middle"], bottom: [0, 20, "middle"] };

export const legSeconds = (reduced) => (reduced ? 0 : 2.2);

/** Real town positions, north up. The taxi drives to wherever the chosen day ends. */
export default function RouteMap({ pkg, day, reduced }) {
  const m = useMemo(() => layout(pkg), [pkg]);
  const { walk, stop } = pkg.plan[day];
  const goal = m.stops[stop];
  const pos = useMotionValue(0);

  useEffect(() => {
    const run = animate(pos, goal, { duration: legSeconds(reduced), ease: [0.45, 0, 0.2, 1] });
    return () => run.stop();
  }, [pos, goal, reduced]);

  const x = useTransform(pos, m.share, m.line.map((p) => p[0]));
  const y = useTransform(pos, m.share, m.line.map((p) => p[1]));
  const here = new Set([pkg.road[stop], ...(walk ?? [])]);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={`Route map: ${[...new Set(pkg.road)].join(", ")}`}>
      <path d={m.d} fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      <motion.path d={m.d} fill="none" stroke="#d8a94e" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" style={{ pathLength: pos }} />
      {m.walks.map(([a, b]) => {
        const on = walk?.[1] === b;
        return <path key={b} d={`M${m.at[a].map(r1).join(" ")}L${m.at[b].map(r1).join(" ")}`} stroke={on ? "#f3d995" : "#fff"} strokeOpacity={on ? 1 : 0.5} strokeWidth="2.5" strokeDasharray="1 6" strokeLinecap="round" />;
      })}
      {m.labels.map((n) => {
        const [px, py] = m.at[n].map(r1), [dx, dy, anchor] = LABEL[TOWNS[n][2]], on = here.has(n);
        const clear = n === pkg.road[stop] ? 1.75 : 1; // room for the parked taxi
        return (
          <g key={n}>
            <circle cx={px} cy={py} r={on ? 6 : 4.5} fill={on ? "#d8a94e" : "#0f1a24"} stroke={on ? "#fff" : "#d8a94e"} strokeWidth="2" style={{ transition: "all .4s" }} />
            <text x={px + dx * clear} y={py + (dx ? dy : dy * clear)} textAnchor={anchor} className="text-[15px] sm:text-[13px]" fontWeight={on ? 700 : 500} fill={on ? "#f3d995" : "#fff"} stroke="#0f1a24" strokeWidth="4" paintOrder="stroke" style={{ transition: "fill .4s, x .4s, y .4s" }}>{n}</text>
          </g>
        );
      })}
      <motion.g style={{ x, y }}>
        <circle r="13" fill="#d8a94e" stroke="#fff" strokeWidth="2.5" />
        <Car x={-8.5} y={-9} width={17} height={17} color="#0a1017" strokeWidth={2.2} />
      </motion.g>
    </svg>
  );
}
