import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const b = await req.json();
    const lead = {
      name: String(b.name || "").slice(0, 80), phone: String(b.phone || "").slice(0, 20),
      pickup: String(b.pickup || "").slice(0, 100), destination: String(b.destination || "").slice(0, 100),
      date: String(b.date || "").slice(0, 20), pax: String(b.pax || "").slice(0, 4), vehicle: String(b.vehicle || "").slice(0, 60),
      at: new Date().toISOString(),
    };
    if (!lead.name || !lead.phone) return NextResponse.json({ ok: false }, { status: 400 });
    console.log("NEW LEAD", lead);
    // Google Sheet (Apps Script) / CRM / Zapier webhook
    if (process.env.LEAD_WEBHOOK_URL) {
      await fetch(process.env.LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(lead) }).catch(() => {});
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}
