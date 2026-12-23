"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ArrowRight, Loader2, Zap } from "lucide-react";
import { PLACES, SITE, waLink } from "@/lib/site";
import { trackLead } from "@/lib/track";
import { WhatsAppIcon } from "./Icons";

const VEHICLES = ["Sedan (4 seats)", "Ertiga (6 seats)", "Innova Crysta (7 seats)", "Tempo Traveller (12-17)"];
const field = "w-full rounded-lg border border-ink/15 bg-white px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink/35 focus:border-gold-deep focus:ring-4 focus:ring-gold/25";
const label = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-ink/55";

export default function BookingForm({ defaultDestination = "", id = "enquiry", compact = false }) {
  const [state, setState] = useState("idle"); // idle | sending | done
  const [error, setError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd.entries());
    if (data.website) return; // honeypot
    if (!/^[6-9]\d{9}$/.test(data.phone.replace(/\D/g, "").slice(-10))) return setError("Sahi 10-digit mobile number daalein.");
    setError("");
    setState("sending");
    try {
      await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    } catch {}
    trackLead("enquiry_form");
    setState("done");
    const msg = `Hello ${SITE.name}, taxi booking enquiry:\nName: ${data.name}\nPhone: ${data.phone}\nPickup: ${data.pickup}\nDestination: ${data.destination}\nDate: ${data.date || "-"}\nVehicle: ${data.vehicle}\nPassengers: ${data.pax}`;
    window.open(waLink(msg), "_blank", "noopener");
  }

  return (
    <div id={id} className="relative scroll-mt-28 rounded-2xl border border-white/40 bg-ivory/95 p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,.55)] backdrop-blur-xl sm:p-8">
      <div className="absolute -top-3.5 left-6 flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold shadow-lg">
        <Zap size={12} fill="currentColor" /> Quote in 15 min
      </div>
      <AnimatePresence mode="wait">
        {state === "done" ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-10 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="mx-auto w-fit text-emerald-600">
              <CheckCircle2 size={60} strokeWidth={1.5} />
            </motion.div>
            <h3 className="mt-4 font-display text-2xl font-semibold">Dhanyawad!</h3>
            <p className="mt-1 text-ink/65">Hamari team jaldi hi aapko call / WhatsApp karegi.</p>
            <button onClick={() => setState("idle")} className="mt-6 text-sm font-semibold text-gold-deep underline underline-offset-4">Ek aur enquiry bhejein</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={onSubmit} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div>
              <h3 className="font-display text-2xl font-semibold tracking-tight">Plan your journey</h3>
              {!compact && <p className="mt-0.5 text-sm text-ink/55">Free quote — koi booking charge nahi.</p>}
            </div>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className={label} htmlFor={`${id}-name`}>Name</label><input id={`${id}-name`} name="name" required placeholder="Aapka naam" autoComplete="name" className={field} /></div>
              <div><label className={label} htmlFor={`${id}-phone`}>Mobile</label><input id={`${id}-phone`} name="phone" required type="tel" inputMode="numeric" placeholder="10-digit number" autoComplete="tel" className={field} /></div>
              <div><label className={label} htmlFor={`${id}-pickup`}>Pickup</label><input id={`${id}-pickup`} name="pickup" required defaultValue="Haridwar" placeholder="Pickup location" className={field} /></div>
              <div>
                <label className={label} htmlFor={`${id}-dest`}>Destination</label>
                <select id={`${id}-dest`} name="destination" required defaultValue={defaultDestination} className={field}>
                  <option value="" disabled>Select destination</option>
                  {PLACES.filter((p) => p.id !== "haridwar").map((p) => <option key={p.id}>{p.name}</option>)}
                  <option>Char Dham Yatra (Complete)</option>
                  <option>Do Dham (Kedarnath + Badrinath)</option>
                  <option>Delhi Airport / Station</option>
                  <option>Haridwar Local Sightseeing</option>
                  <option>Other</option>
                </select>
              </div>
              <div><label className={label} htmlFor={`${id}-date`}>Date</label><input id={`${id}-date`} name="date" type="date" min={new Date().toISOString().split("T")[0]} className={field} /></div>
              <div>
                <label className={label} htmlFor={`${id}-pax`}>Passengers</label>
                <select id={`${id}-pax`} name="pax" defaultValue="2" className={field}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 17].map((n) => <option key={n} value={n}>{n} Passenger{n > 1 ? "s" : ""}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className={label} htmlFor={`${id}-veh`}>Vehicle</label>
              <select id={`${id}-veh`} name="vehicle" className={field}>{VEHICLES.map((v) => <option key={v}>{v}</option>)}</select>
            </div>
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}
            <button disabled={state === "sending"} className="group flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-5 py-4 text-[15px] font-semibold tracking-wide text-white shadow-xl shadow-ink/20 transition hover:bg-night active:scale-[0.99] disabled:opacity-70">
              {state === "sending" ? <Loader2 className="animate-spin" size={18} /> : null}
              Get Free Quote
              {state !== "sending" && <ArrowRight size={18} className="text-gold transition group-hover:translate-x-1" />}
            </button>
            <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink/50">
              <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Submit karte hi WhatsApp par bhi details khul jayengi
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
