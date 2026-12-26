"use client";
import Image from "next/image";
import { motion } from "framer-motion";

const heroPhoto = (p) => `/places/${p.id}-${p.hero ?? 1}.jpg`;

/**
 * Destination photos behind the hero. `layers` = [{ key, place, x, y, r }], newest last.
 * A new photo opens as a circle from the taxi (x, y) until it covers the hero (radius r).
 */
export default function PhotoReveal({ layers, upcoming, onCovered }) {
  return (
    <>
      {/* warm up the photo of the stop the taxi is heading to */}
      <Image key={`up-${upcoming.id}`} src={heroPhoto(upcoming)} alt="" fill sizes="100vw" quality={75} className="object-cover opacity-0" aria-hidden />
      {layers.map(({ key, place, x, y, r }) => (
        <motion.div
          key={key} className="absolute inset-0"
          initial={r ? { clipPath: `circle(0px at ${x}px ${y}px)` } : false}
          animate={r ? { clipPath: `circle(${r}px at ${x}px ${y}px)` } : undefined}
          transition={{ duration: 1.5, ease: [0.6, 0, 0.2, 1] }}
          onAnimationComplete={() => onCovered(key)}
        >
          <Image src={heroPhoto(place)} alt={`${place.name} — ${place.gate}`} fill priority={key === 0} sizes="100vw" quality={75} className="kenburns object-cover" />
        </motion.div>
      ))}
      {layers.slice(-1).map(({ key, x, y, r }) => r > 0 && (
        <motion.span
          key={`ring-${key}`} aria-hidden className="absolute rounded-full border-[3px] border-gold"
          style={{ left: x - r, top: y - r, width: r * 2, height: r * 2 }}
          initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 1.5, ease: [0.6, 0, 0.2, 1] }}
        />
      ))}
    </>
  );
}
