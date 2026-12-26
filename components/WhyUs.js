"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { BadgeIndianRupee, Car, Clock, HeartHandshake, MapPinned, Pause, Play, ShieldCheck, Sparkles, Star, Volume2, VolumeX } from "lucide-react";
import { DRIVER, REVIEWS, STEPS, WHY } from "@/lib/site";
import Reveal from "./Reveal";
import Portrait from "./why/Portrait";
import WhiteTaxi from "./why/WhiteTaxi";

const ICONS = { ShieldCheck, BadgeIndianRupee, Clock, Sparkles, MapPinned, HeartHandshake };
const LETTERS_PER_S = 16;
const HOLD_MS = 1300; // silence after each line

const reviewOf = (k) => REVIEWS.find((r) => r.about === WHY[k].title);

/** Speaks one line in Hindi when the device has a Hindi voice. Returns a function that stops it. */
function speak(line, woman, onEnd) {
  const synth = window.speechSynthesis;
  const voices = synth.getVoices();
  const hindi = voices.find((v) => v.lang.replace("_", "-").startsWith("hi"));
  const voice = hindi ?? voices.find((v) => v.lang.replace("_", "-") === "en-IN");
  const u = new SpeechSynthesisUtterance(hindi ? line.say : line.text);
  if (voice) { u.voice = voice; u.lang = voice.lang; }
  u.pitch = woman ? 1.25 : 0.9;
  u.onend = onEnd;
  synth.cancel();
  synth.speak(u);
  return () => { u.onend = null; synth.cancel(); };
}

export default function WhyUs() {
  const steps = useRef(null);
  const { scrollYProgress } = useScroll({ target: steps, offset: ["start 80%", "end 60%"] });
  const carL = useTransform(scrollYProgress, (v) => `${v * 100}%`);

  const stage = useRef(null);
  const visible = useInView(stage, { amount: 0.35 });
  const reduced = useReducedMotion();
  // `n` restarts a line even when the same one is chosen again
  const [turn, setTurn] = useState({ point: 0, who: "driver", n: 0 });
  const [guest, setGuest] = useState(REVIEWS[0]); // stays on stage, listening, until another traveller speaks
  const [tour, setTour] = useState(true);         // go through every point; off once the visitor picks one
  const [playing, setPlaying] = useState(true);
  const [voice, setVoice] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);
  const [spoken, setSpoken] = useState(0);        // letters said so far, stepped per word
  const chars = useMotionValue(0);

  const line = turn.who === "driver" ? WHY[turn.point] : guest;
  const running = playing && visible && !reduced;
  const words = line.text.split(" ");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setCanSpeak(true);
    window.speechSynthesis.getVoices(); // browsers load the list on first request
  }, []);

  const say = useCallback((point, who) => {
    const r = reviewOf(point);
    if (r) setGuest(r);
    setSpoken(0);
    setTurn((t) => ({ point, who, n: t.n + 1 }));
  }, []);

  const next = useCallback(() => {
    if (turn.who === "driver" && reviewOf(turn.point)) say(turn.point, "guest");
    else if (tour && turn.point < WHY.length - 1) say(turn.point + 1, "driver");
    else setPlaying(false);
  }, [turn, tour, say]);

  useEffect(() => {
    if (!running) return;
    const text = line.text;
    let frame, timer, shown = 0, over = false;
    const start = performance.now();
    const finish = () => { if (!over) { over = true; timer = setTimeout(next, HOLD_MS); } };
    let voiceOver = !voice;
    const stopVoice = voice ? speak(line, ["couple", "sunita"].includes(line.look), () => { voiceOver = true; }) : null;
    const limit = (text.length / LETTERS_PER_S) * 3 + 4; // in case the browser never reports the end of speech
    const tick = (now) => {
      const s = (now - start) / 1000, at = s * LETTERS_PER_S;
      const said = Math.min(text.length, at);
      const edge = said >= text.length ? text.length : text.lastIndexOf(" ", said) + 1;
      if (edge !== shown) { shown = edge; setSpoken(edge); }
      // lips keep moving through the line again if the voice is slower than the text
      const done = at >= text.length && (voiceOver || s > limit);
      chars.set(done ? text.length : at % text.length);
      if (done) finish(); else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); stopVoice?.(); };
  }, [running, voice, line, turn.n, next, chars]);

  const pick = (point, who = "driver") => { setTour(false); setPlaying(true); say(point, who); };
  const toggle = () => {
    if (!playing && spoken >= line.text.length) { setTour(true); say(turn.point === WHY.length - 1 ? 0 : turn.point, "driver"); }
    setPlaying(!playing);
  };
  const toggleVoice = () => {
    if (!voice && !playing) { setPlaying(true); say(turn.point, turn.who); }
    setVoice(!voice);
  };

  const talking = (who) => running && turn.who === who && spoken < line.text.length;
  const guestPoint = WHY.findIndex((w) => w.title === guest.about);
  // a paused or reduced-motion visitor still gets the whole sentence
  const lit = running ? spoken : line.text.length;
  let at = 0;

  const speaker = (who, person, label, sub) => (
    <button type="button" onClick={() => pick(who === "driver" ? turn.point : guestPoint, who)} aria-label={`${label} ko suniye`} className="group relative block w-full max-w-[290px] text-center">
      <span className={`block origin-bottom transition duration-500 ${turn.who === who ? "scale-100" : "scale-[.92] saturate-[.7] group-hover:saturate-100"}`}><Portrait {...person} text={line.text} chars={chars} speaking={talking(who)} /></span>
      <span className={`relative mb-4 block rounded-xl px-2 py-2 transition-colors duration-500 ${turn.who === who ? "bg-ink text-white" : "bg-white text-ink"}`}>
        <span className="block font-medium leading-tight">{label}</span><span className="block text-sm opacity-80">{sub}</span>
      </span>
    </button>
  );

  return (
    <MotionConfig reducedMotion="user">
      <section id="why" className="bg-ivory py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="max-w-2xl">
            <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">Why choose us</p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-6xl">Kyun chunein <span className="italic text-gold-deep">humein?</span></h2>
            <p className="mt-5 text-lg text-ink/70">Suniye hamare driver ka vaada, aur yatriyon ka jawab.</p>
          </Reveal>

          {/* the conversation */}
          <div ref={stage} className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-b from-[#f6dfae] via-[#f5e6c6] to-sand">
            <svg viewBox="0 0 1240 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-2/3 w-full" aria-hidden="true">
              <circle cx="620" cy="110" r="90" fill="#fff3cf" />
              <path d="M0 190 L160 80 L290 170 L460 40 L640 180 L800 90 L960 170 L1090 60 L1240 170 V300 H0 Z" fill="#c9bd96" />
              <path d="M0 230 Q220 130 480 210 T940 190 T1240 220 V300 H0 Z" fill="#6f8a72" />
              <path d="M0 268 Q400 236 800 262 T1240 258 V300 H0 Z" fill="#0d2923" />
            </svg>

            <div className="relative grid grid-cols-2 items-end gap-x-3 px-4 pt-5 sm:px-8 sm:pt-8 lg:grid-cols-[270px_1fr_270px] lg:gap-x-8">
              <div className="col-span-2 self-start lg:order-2 lg:col-span-1">
                <div className="relative min-h-[13.75rem] rounded-3xl bg-white p-6 shadow-xl shadow-ink/10 sm:min-h-[13rem] lg:min-h-[15.5rem] sm:p-8">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div key={turn.n} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#80601f]">
                        {turn.who === "driver" ? WHY[turn.point].title : <>{guest.name}, {guest.from}<span className="flex text-gold-deep" role="img" aria-label={`${guest.stars} star`}>{Array.from({ length: guest.stars }, (_, k) => <Star key={k} size={14} fill="currentColor" />)}</span></>}
                      </p>
                      <p className="mt-3 font-display text-xl leading-snug sm:text-[1.7rem]">
                        {words.map((w, k) => { const from = at; at += w.length + 1; return <span key={k} className={`transition-opacity duration-200 ${from < lit ? "" : "opacity-25"}`}>{w} </span>; })}
                      </p>
                    </motion.div>
                  </AnimatePresence>
                  <motion.span aria-hidden="true" initial={false} animate={{ left: turn.who === "driver" ? "14%" : "80%" }} transition={{ type: "spring", stiffness: 260, damping: 26 }} className="absolute -bottom-2.5 h-6 w-6 rotate-45 rounded-sm bg-white" />
                </div>
                <WhiteTaxi className="mx-auto mb-3 mt-12 hidden w-[86%] max-w-[480px] lg:block" />
              </div>
              <div className="mt-6 flex justify-center self-end lg:order-1">{speaker("driver", { look: "driver", photo: DRIVER.photo, name: DRIVER.name }, DRIVER.name, DRIVER.role)}</div>
              <div className="mt-6 self-end lg:order-3">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={guest.name} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ duration: 0.3 }} className="flex justify-center">{speaker("guest", { look: guest.look, photo: guest.photo, name: guest.name }, guest.name, guest.from)}</motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-3 bg-forest px-4 py-4 text-white sm:px-8">
              <p className="text-sm text-white/80">Chitra aur awaaz animation hain.</p>
              <div className="flex gap-2">
                {canSpeak && !reduced && <button type="button" aria-pressed={voice} onClick={toggleVoice} className={`flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-95 ${voice ? "bg-white text-ink" : "bg-gold text-ink hover:bg-white"}`}>{voice ? <><VolumeX size={17} /> Awaaz band karein</> : <><Volume2 size={17} /> Awaaz mein suniye</>}</button>}
                <button type="button" onClick={toggle} aria-label={playing ? "Pause conversation" : "Play conversation"} className="grid h-11 w-11 place-items-center rounded-full bg-white/15 transition hover:bg-white hover:text-ink motion-reduce:hidden">{playing ? <Pause size={17} /> : <Play size={17} className="translate-x-px" />}</button>
              </div>
            </div>
          </div>

          {/* every point stays readable, and starts its own conversation */}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w, k) => {
              const Icon = ICONS[w.icon] ?? Star, on = k === turn.point;
              return (
                <Reveal key={w.title} delay={(k % 3) * 0.08} y={24}>
                  <button type="button" aria-pressed={on} onClick={() => pick(k)} className="group relative flex h-full w-full gap-4 rounded-2xl border border-ink/10 bg-white p-5 text-left transition hover:border-gold-deep/60 sm:p-6">
                    {on && <motion.span layoutId="why-active" transition={{ type: "spring", stiffness: 320, damping: 34 }} className="absolute -inset-px rounded-2xl border-2 border-gold-deep bg-sand/50" />}
                    <span className={`relative grid h-11 w-11 flex-none place-items-center rounded-full transition duration-500 ${on ? "bg-gold text-ink" : "bg-sand text-[#80601f] group-hover:bg-gold group-hover:text-ink"}`}><Icon size={21} strokeWidth={1.7} /></span>
                    <span className="relative"><span className="block font-display text-xl font-medium">{w.title}</span><span className="mt-1.5 block leading-relaxed text-ink/70">{w.text}</span></span>
                  </button>
                </Reveal>
              );
            })}
          </div>

          {/* how it works */}
          <div ref={steps} className="relative mt-28">
            <Reveal className="text-center">
              <p className="text-[12px] font-semibold uppercase tracking-[0.3em] text-gold-deep">How it works</p>
              <h2 className="mt-4 font-display text-4xl font-medium tracking-tight sm:text-5xl">Booking sirf <span className="italic text-gold-deep">3 steps</span> mein</h2>
            </Reveal>
            <div className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
              <div className="absolute left-[16.6%] right-[16.6%] top-8 hidden h-px bg-ink/15 md:block">
                <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-gold-deep" />
                <motion.span style={{ left: carL }} className="absolute -top-[22px] -translate-x-1/2 text-gold-deep"><Car size={28} strokeWidth={1.6} className="bob" /></motion.span>
              </div>
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.15} className="relative text-center">
                  <motion.div initial={{ scale: 0.3, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, margin: "-60px" }} transition={{ type: "spring", stiffness: 220, damping: 14, delay: i * 0.18 }} className="relative mx-auto grid h-16 w-16 place-items-center rounded-full border border-gold-deep/50 bg-ivory font-display text-xl text-gold-deep shadow-[0_0_0_8px_var(--color-ivory)]">{s.n}</motion.div>
                  <h3 className="mt-6 font-display text-2xl font-medium">{s.title}</h3>
                  <p className="mx-auto mt-2 max-w-xs text-ink/70">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}
