// Google Ads / GA4 conversion helpers
export function track(event, params = {}) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", event, params);
}

export function trackLead(source = "form") {
  track("generate_lead", { source });
  const conv = process.env.NEXT_PUBLIC_ADS_CONVERSION;
  if (conv) track("conversion", { send_to: conv });
}

export const trackWhatsApp = () => trackLead("whatsapp_click");
export const trackCall = () => trackLead("call_click");
