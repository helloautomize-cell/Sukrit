import { z } from "zod";
import { normaliseIndianMobile } from "@/lib/whatsapp";

const text = (max: number) => z.string().trim().max(max).optional().default("");

export const leadSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z
    .string()
    .transform(normaliseIndianMobile)
    .pipe(z.string().regex(/^[6-9]\d{9}$/)),
  concern: text(80),
  time: text(60),
  consent: z.union([z.literal("on"), z.literal("true"), z.literal(true)]),
  company: text(200),
  form: text(40),
  page: text(120),
  pageTitle: text(200),
  pagePath: text(200),
  utm_source: text(300),
  utm_medium: text(300),
  utm_campaign: text(300),
  utm_content: text(300),
  utm_term: text(300),
  gclid: text(300),
  gbraid: text(300),
  wbraid: text(300),
  fbclid: text(300),
  landingPage: text(1500),
  referrer: text(500),
});

export type LeadInput = z.infer<typeof leadSchema>;

// Short form names for the first-letter field names used in the page HTML.
export function leadFromForm(formData: FormData) {
  const raw: Record<string, string> = {};
  for (const [key, value] of formData.entries()) if (typeof value === "string") raw[key] = value;
  return {
    ...raw,
    name: raw.name || raw.n || "",
    phone: raw.phone || raw.p || "",
    concern: raw.concern || raw.c || "",
    time: raw.time || raw.t || "",
  };
}

function device(ua: string) {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "Tablet";
  if (/Mobi|iPhone|iPod|Android.*Mobile|Opera Mini|IEMobile/i.test(ua)) return "Mobile";
  return ua ? "Desktop" : "";
}

function browser(ua: string) {
  const checks: Array<[RegExp, string]> = [
    [/Edg\//, "Edge"],
    [/OPR\/|Opera/, "Opera"],
    [/SamsungBrowser/, "Samsung Internet"],
    [/FBAN|FBAV|FB_IAB/, "Facebook in-app"],
    [/Instagram/, "Instagram in-app"],
    [/CriOS|Chrome\//, "Chrome"],
    [/FxiOS|Firefox\//, "Firefox"],
    [/Safari\//, "Safari"],
  ];
  return checks.find(([test]) => test.test(ua))?.[1] || (ua ? "Other" : "");
}

function istTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\bam\b/, "AM")
    .replace(/\bpm\b/, "PM");
}

export function buildLead(input: LeadInput, request: Request) {
  const ua = request.headers.get("user-agent") || "";
  const now = new Date();
  const phone = input.phone;
  return {
    id: `OC-${now.getTime().toString(36).toUpperCase()}`,
    submittedOn: istTime(now),
    submittedIso: now.toISOString(),
    name: input.name,
    phone: `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`,
    concern: input.concern,
    bestTime: input.time,
    form: input.form,
    page: input.page,
    pageTitle: input.pageTitle,
    pagePath: input.pagePath,
    source: input.utm_source,
    medium: input.utm_medium,
    campaign: input.utm_campaign,
    content: input.utm_content,
    term: input.utm_term,
    gclid: input.gclid || input.gbraid || input.wbraid,
    fbclid: input.fbclid,
    landingPage: input.landingPage,
    referrer: input.referrer,
    device: device(ua),
    browser: browser(ua),
  };
}

export type Lead = ReturnType<typeof buildLead>;

// Sends the lead to the Google Apps Script web app (Sheet + email). Never throws.
export async function forwardLead(lead: Lead) {
  const url = process.env.LEADS_SCRIPT_URL;
  if (!url) {
    console.error("[lead-not-forwarded] LEADS_SCRIPT_URL is not set", JSON.stringify(lead));
    return false;
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret: process.env.LEADS_SCRIPT_SECRET || "", lead }),
      redirect: "follow",
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });
    const body = await response.text();
    if (response.ok && body.includes('"ok":true')) return true;
    console.error(
      "[lead-not-forwarded] script answered",
      response.status,
      body.slice(0, 300),
      JSON.stringify(lead),
    );
  } catch (error) {
    console.error("[lead-not-forwarded]", String(error), JSON.stringify(lead));
  }
  return false;
}
