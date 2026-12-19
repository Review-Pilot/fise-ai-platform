// Lead urgency + owner-hours routing for home-service chatbots.
// Pure helpers (no DB access) so they are easy to test.

const URGENT_PATTERNS = [
  /\b(burst|bursting|burs[t]?)\b/i,
  /\b(flood(?:ed|ing)?|overflow(?:ing)?|geyser|water heater)\b.*\b(burst|leak|leaking|broke|broken|flood|pouring|dripping|spraying)\b/i,
  /\b(burst|leak|leaking|broke|broken|flood|pouring|spraying)\b.*\b(geyser|pipe|water|ceiling|roof|tap)\b/i,
  /\b(no (?:power|electricity|lights?|hot water|water))\b/i,
  /\b(power (?:is )?out|tripping|sparking|sparks|burning smell|smell(?:s|ing)? (?:of )?(?:burning|smoke)|electric(?:al)? (?:fire|shock)|shocked)\b/i,
  /\b(gas (?:leak|smell)|smell(?:s|ing)? (?:of )?gas)\b/i,
  /\b(locked out|lockout|lost (?:my )?keys?|broke(?:n)? into|break[- ]?in|burglar)\b/i,
  /\b(emergency|urgent|urgently|asap|right now|immediately|as soon as possible|tonight)\b/i,
  /\b(roof (?:is )?leak(?:ing)?|leaking roof|water (?:is )?coming (?:in|through)|storm damage)\b/i,
  /\b(snake|bees? (?:swarm|in)|swarm|wasp nest)\b.*\b(house|inside|home|kids?|children)\b/i,
  /\b(sewage|sewer|blocked drain|drain (?:is )?(?:blocked|overflowing)|toilet overflowing)\b/i,
  /\b(inverter|solar)\b.*\b(fire|smoke|smoking|sparking|tripping)\b/i,
  /\b(aircon|air con|a\/c|hvac)\b.*\b(not working|broken|dead)\b.*\b(today|tonight|hot|baby|elderly)\b/i
];

export function classifyLeadUrgency(text, flaggedUrgent = false) {
  if (flaggedUrgent) return "urgent";
  const value = String(text || "");
  return URGENT_PATTERNS.some((pattern) => pattern.test(value)) ? "urgent" : "casual";
}

export function normaliseHour(value, fallback) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || "").trim());
  if (!match) return fallback;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return fallback;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function normaliseTimezone(value, fallback = "Africa/Johannesburg") {
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: String(value || fallback) });
    return String(value || fallback);
  } catch {
    return fallback;
  }
}

// WhatsApp wants digits only, with country code (e.g. 27821234567).
export function normaliseWhatsAppNumber(value) {
  let digits = String(value || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = "27" + digits.slice(1);
  digits = digits.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15 ? digits : "";
}

export function withinOwnerHours(now, { start = "08:00", end = "17:00", timezone = "Africa/Johannesburg" } = {}) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value) % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value);
  const current = hour * 60 + minute;
  const toMinutes = (v) => Number(v.slice(0, 2)) * 60 + Number(v.slice(3, 5));
  const s = toMinutes(start);
  const e = toMinutes(end);
  if (s === e) return true;
  return s < e ? current >= s && current < e : current >= s || current < e;
}

// Urgent leads always ping. Casual leads only ping inside owner hours.
export function shouldPingOwner(urgency, now, settings) {
  if (urgency === "urgent") return true;
  return withinOwnerHours(now, settings);
}

export function formatWhatsAppLead(lead, urgency, business) {
  const tag = urgency === "urgent" ? "🔴 URGENT LEAD" : "🟢 New lead";
  const lines = [
    `${tag}${business ? ` · ${business}` : ""}`,
    `Name: ${lead.name}`,
    `Phone: ${lead.phone}`
  ];
  if (lead.email) lines.push(`Email: ${lead.email}`);
  lines.push(`Problem: ${lead.enquiry}`);
  lines.push("Full chat and all leads: your Fise dashboard.");
  return lines.join("\n");
}

// Sends via the WhatsApp Business Cloud API. Returns true on success.
// Secrets: WHATSAPP_TOKEN, WHATSAPP_PHONE_NUMBER_ID. Optional approved template:
// WHATSAPP_LEAD_TEMPLATE (body takes 2 params: tag line, details), WHATSAPP_TEMPLATE_LANG.
export async function sendWhatsAppLead(env, to, lead, urgency, business, fetchImpl = fetch) {
  if (!env.WHATSAPP_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID || !to) return false;
  const text = formatWhatsAppLead(lead, urgency, business);
  const flat = (s) => String(s).replace(/\s*\n+\s*/g, " | ").slice(0, 900);
  const [tagLine, ...rest] = text.split("\n");
  const payload = env.WHATSAPP_LEAD_TEMPLATE
    ? {
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: env.WHATSAPP_LEAD_TEMPLATE,
          language: { code: env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [{ type: "body", parameters: [{ type: "text", text: flat(tagLine) }, { type: "text", text: flat(rest.join("\n")) }] }]
        }
      }
    : { messaging_product: "whatsapp", to, type: "text", text: { body: text.slice(0, 3800) } };
  try {
    const response = await fetchImpl(`https://graph.facebook.com/v21.0/${encodeURIComponent(env.WHATSAPP_PHONE_NUMBER_ID)}/messages`, {
      method: "POST",
      headers: { authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) console.error("WhatsApp lead delivery failed", response.status);
    return response.ok;
  } catch (error) {
    console.error("WhatsApp lead delivery error", error);
    return false;
  }
}
