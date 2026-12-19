import test from "node:test";
import assert from "node:assert/strict";
import { classifyLeadUrgency, normaliseWhatsAppNumber, withinOwnerHours, shouldPingOwner, formatWhatsAppLead, sendWhatsAppLead } from "../src/lead-routing.js";

test("classifies emergencies as urgent", () => {
  for (const text of ["My geyser burst and water is everywhere", "no power in the whole house", "I'm locked out", "gas smell in kitchen", "roof is leaking badly", "this is urgent", "inverter is smoking"]) {
    assert.equal(classifyLeadUrgency(text), "urgent", text);
  }
});
test("classifies normal enquiries as casual", () => {
  for (const text of ["Can I get a quote to paint two bedrooms?", "Do you service pools in Centurion?", "Looking to install solar panels next month"]) {
    assert.equal(classifyLeadUrgency(text), "casual", text);
  }
});
test("visitor emergency flag forces urgent", () => assert.equal(classifyLeadUrgency("quote please", true), "urgent"));
test("normalises WhatsApp numbers", () => {
  assert.equal(normaliseWhatsAppNumber("082 123 4567"), "27821234567");
  assert.equal(normaliseWhatsAppNumber("+27 82 123 4567"), "27821234567");
  assert.equal(normaliseWhatsAppNumber("abc"), "");
});
test("owner hours default 8-5 in Johannesburg (UTC+2)", () => {
  const s = { start: "08:00", end: "17:00", timezone: "Africa/Johannesburg" };
  assert.equal(withinOwnerHours(new Date("2026-12-19T08:00:00Z"), s), true); // 10:00
  assert.equal(withinOwnerHours(new Date("2026-12-19T16:00:00Z"), s), false); // 18:00
  assert.equal(shouldPingOwner("urgent", new Date("2026-12-19T22:00:00Z"), s), true);
  assert.equal(shouldPingOwner("casual", new Date("2026-12-19T22:00:00Z"), s), false);
});
test("formats lead message and sends via Cloud API", async () => {
  const lead = { name: "Sam", phone: "0821234567", email: "", enquiry: "Burst geyser" };
  assert.match(formatWhatsAppLead(lead, "urgent", "ACME Plumbing"), /^🔴 URGENT LEAD · ACME Plumbing/);
  let call;
  const ok = await sendWhatsAppLead({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "123" }, "27821234567", lead, "casual", "ACME", async (url, init) => { call = { url, body: JSON.parse(init.body) }; return { ok: true, status: 200 }; });
  assert.equal(ok, true);
  assert.match(call.url, /123\/messages$/);
  assert.equal(call.body.type, "text");
  assert.equal(await sendWhatsAppLead({}, "27821234567", lead, "casual", "ACME"), false);
});
