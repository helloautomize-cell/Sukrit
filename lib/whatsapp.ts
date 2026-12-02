import { z } from "zod";
import { site } from "@/lib/site";

export function normaliseIndianMobile(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

const mobileSchema = z
  .string()
  .min(10)
  .transform(normaliseIndianMobile)
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10 digit Indian mobile number"));

const optionalText = z.string().max(160).optional().default("");
const utmSchema = z.object({
  utmSource: optionalText,
  utmMedium: optionalText,
  utmCampaign: optionalText,
  page: optionalText,
});

const consentSchema = z
  .string()
  .refine((value) => value === "on" || value === "true", "Consent is required");

export const callbackLeadSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: mobileSchema,
    concern: z.string().trim().min(2).max(80),
    time: z.string().trim().min(2).max(60),
    consent: consentSchema,
    company: optionalText,
    ...utmSchema.shape,
  })
  .refine((data) => !data.company, { message: "Spam check failed" });

export const appointmentLeadSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    phone: mobileSchema,
    age: z.coerce.number().int().min(0).max(110),
    ageUnit: z.enum(["years", "months"]),
    reason: z.string().trim().min(2).max(120),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeOfDay: z.enum(["Morning", "Afternoon", "Evening"]),
    city: optionalText,
    under18: optionalText,
    guardian: optionalText,
    consent: consentSchema,
    company: optionalText,
    ...utmSchema.shape,
  })
  .refine((data) => !data.company, { message: "Spam check failed" })
  .refine((data) => data.age >= 18 || data.under18 === "on" || data.under18 === "true", {
    message: "Confirm guardian consent for patients under 18",
  })
  .refine((data) => data.age >= 18 || data.guardian.trim().length >= 2, {
    message: "Guardian name is required for patients under 18",
  })
  .refine((data) => {
    const date = new Date(`${data.date}T00:00:00`);
    return date.getDay() !== 0;
  }, "The clinic is closed on Sundays")
  .refine((data) => {
    const today = new Date();
    const istNow = new Date(today.getTime() + (330 + today.getTimezoneOffset()) * 60_000);
    const start = new Date(`${istNow.toISOString().slice(0, 10)}T00:00:00`);
    const picked = new Date(`${data.date}T00:00:00`);
    const diff = Math.round((picked.getTime() - start.getTime()) / 86_400_000);
    return diff >= 0 && diff <= 60;
  }, "Choose a date within the next 60 days");

export type CallbackLead = z.infer<typeof callbackLeadSchema>;
export type AppointmentLead = z.infer<typeof appointmentLeadSchema>;

function sourceLine(data: { utmSource?: string; utmMedium?: string; utmCampaign?: string }) {
  const parts = [data.utmSource, data.utmMedium, data.utmCampaign].filter(Boolean);
  return parts.length ? `\nSource: ${parts.join(" / ")}` : "";
}

export function callbackMessage(data: CallbackLead) {
  return (
    [
      "Hello OptraCare, please call me back.",
      site.features.offer ? "I would like the 25% first-session offer." : "",
      `Name: ${data.name}`,
      `Mobile: +91 ${data.phone}`,
      `Concern: ${data.concern}`,
      `Best time: ${data.time}`,
      data.page ? `Page: ${data.page}` : "",
    ]
      .filter(Boolean)
      .join("\n") + `${sourceLine(data)}\nSent from ${site.domain}`
  );
}

export function appointmentMessage(data: AppointmentLead) {
  const age = `${data.age} ${data.ageUnit}`;
  return (
    [
      "Hello OptraCare, I would like to book an appointment.",
      `Name: ${data.name}`,
      `Mobile: +91 ${data.phone}`,
      `Age: ${age}`,
      data.age < 18 ? `Guardian: ${data.guardian}` : "",
      `Reason: ${data.reason}`,
      `Preferred date: ${data.date}`,
      `Time of day: ${data.timeOfDay}`,
      data.city ? `City: ${data.city}` : "",
      data.page ? `Page: ${data.page}` : "",
    ]
      .filter(Boolean)
      .join("\n") + `${sourceLine(data)}\nSent from ${site.domain}`
  );
}

export function waUrl(message: string) {
  return `https://wa.me/${site.contact.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

function formObject(formData: FormData) {
  return Object.fromEntries(
    [...formData.entries()].map(([key, value]) => [key, typeof value === "string" ? value : ""]),
  );
}

export function parseCallbackForm(formData: FormData) {
  const raw = formObject(formData) as Record<string, string>;
  if (!raw.name && raw.n) raw.name = raw.n;
  if (!raw.phone && raw.p) raw.phone = raw.p;
  if (!raw.concern && raw.c) raw.concern = raw.c;
  if (!raw.time && raw.t) raw.time = raw.t;
  return callbackLeadSchema.safeParse(raw);
}

export function parseAppointmentForm(formData: FormData) {
  return appointmentLeadSchema.safeParse(formObject(formData));
}
