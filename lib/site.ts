import { z } from "zod";

const optionalFact = z.string();

const trustBadgeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  confirmed: z.boolean(),
  enabled: z.boolean(),
});

const dayHoursSchema = z.object({
  day: z.enum(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]),
  shortDay: z.string().min(3).max(3),
  opens: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullable(),
  closes: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullable(),
  closed: z.boolean(),
  confirmed: z.boolean(),
});

export const siteSchema = z.object({
  name: z.literal("OptraCare Ortho Sports Clinic"),
  shortName: z.literal("OptraCare"),
  kannadaName: z.literal("ಆಪ್ಟ್ರಾ ಕೇರ್"),
  legalName: optionalFact,
  domain: z.string().min(1),
  indexNowKey: z.string().regex(/^[a-f0-9]{32}$/),
  description: z.string().min(1),
  address: z.object({
    line1: z.literal("14, First Floor, 80 Feet Road"),
    landmark: z.literal("above RBL Bank"),
    area: z.literal("Koramangala"),
    city: z.literal("Bengaluru"),
    postalCode: z.literal("560034"),
    full: z.string().min(1),
    note: z.string().min(1),
  }),
  geo: z.object({
    latitude: z.number().nullable(),
    longitude: z.number().nullable(),
    confirmation: optionalFact,
  }),
  contact: z.object({
    phoneDisplay: z.string().min(1),
    phoneE164: z.string().regex(/^\+91[6-9]\d{9}$/),
    whatsappDigits: z.string().regex(/^91[6-9]\d{9}$/),
    confirmed: z.boolean(),
    email: optionalFact,
  }),
  hours: z.array(dayHoursSchema).length(7),
  hoursDisplay: z.string().min(1),
  hoursConfirmed: z.boolean(),
  team: z.object({
    lead: z.object({
      name: z.literal("Dr. Sukrit Debnath"),
      qualification: z.literal("MPT"),
      role: z.literal("Co-founder and Chief Physiotherapist"),
      professionalTitle: z.literal("Physiotherapist"),
      registration: optionalFact,
      registrationAuthority: optionalFact,
      registrationLabel: optionalFact,
      languages: optionalFact,
      photo: z.string().startsWith("/images/"),
      photoAlt: z.string().min(1),
    }),
    others: z.array(
      z.object({
        name: z.string().min(1),
        role: z.string().min(1),
        degree: optionalFact,
        image: z.string().startsWith("/images/"),
      }),
    ),
  }),
  founding: z.object({
    year: optionalFact,
    experienceYears: optionalFact,
  }),
  social: z.object({
    instagramHandle: z.literal("optracare"),
    instagramUrl: z.literal("https://www.instagram.com/optracare/"),
  }),
  maps: z.object({
    googleBusinessUrl: z.literal("https://maps.app.goo.gl/89nTYQyvZXncz7bY7"),
    embedUrl: optionalFact,
  }),
  features: z.object({
    trustBadges: z.boolean(),
  }),
  trustBadges: z.array(trustBadgeSchema).length(5),
  legalLastUpdated: optionalFact,
  serviceArea: z.array(z.string().min(1)),
  agencyCredit: z.object({
    beforeLink: z.literal("Powered by "),
    name: z.literal("Automize Media Labs"),
    href: z.literal("https://www.automizemedialabs.com/"),
  }),
});

const mondayToSaturday = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;
const shortDays = {
  Monday: "Mon",
  Tuesday: "Tue",
  Wednesday: "Wed",
  Thursday: "Thu",
  Friday: "Fri",
  Saturday: "Sat",
  Sunday: "Sun",
} as const;

export const site = siteSchema.parse({
  name: "OptraCare Ortho Sports Clinic",
  shortName: "OptraCare",
  kannadaName: "ಆಪ್ಟ್ರಾ ಕೇರ್",
  legalName: "OptraCare Ortho Sports Clinic",
  domain: "optracare.com",
  indexNowKey: "3a90c1947b2eda169b5a2e4ab186c5c5",
  description:
    "Spine, joint and sports physiotherapy in Koramangala, Bengaluru. One-to-one sessions, same-day appointments and no referral needed.",
  address: {
    line1: "14, First Floor, 80 Feet Road",
    landmark: "above RBL Bank",
    area: "Koramangala",
    city: "Bengaluru",
    postalCode: "560034",
    full: "14, First Floor, 80 Feet Road, above RBL Bank, Koramangala, Bengaluru 560034",
    note: "One clinic in Koramangala. The second room next door belongs to the same clinic; there is no other branch.",
  },
  geo: {
    latitude: 12.9332433,
    longitude: 77.6311646,
    confirmation: "Pin resolved from the Google Business listing",
  },
  contact: {
    phoneDisplay: "+91 95913 67577",
    phoneE164: "+919591367577",
    whatsappDigits: "919591367577",
    confirmed: true,
    email: "info@optracare.com",
  },
  hours: [
    ...mondayToSaturday.map((day) => ({
      day,
      shortDay: shortDays[day],
      opens: "08:00",
      closes: "20:00",
      closed: false,
      confirmed: true,
    })),
    {
      day: "Sunday" as const,
      shortDay: "Sun",
      opens: "10:00",
      closes: "19:00",
      closed: false,
      confirmed: true,
    },
  ],
  hoursDisplay: "Monday to Saturday, 8 am to 8 pm. Sunday, 10 am to 7 pm.",
  hoursConfirmed: true,
  team: {
    lead: {
      name: "Dr. Sukrit Debnath",
      qualification: "MPT",
      role: "Co-founder and Chief Physiotherapist",
      professionalTitle: "Physiotherapist",
      registration: "99-8525-4207-0855",
      registrationAuthority: "National Commission for Allied and Healthcare Professions",
      registrationLabel: "NCAHP ID No.",
      languages: "English, Hindi, Kannada, Bengali",
      // The one official portrait: team page, schema, share image and llms.txt all use it.
      photo: "/images/dr-sukrit-debnath-physiotherapist-bengaluru.webp",
      photoAlt: "Dr. Sukrit Debnath, physiotherapist in Bengaluru",
    },
    others: [
      {
        name: "Dr. Vignesh Raj",
        role: "Sports Physiotherapist",
        degree: "MPT",
        image: "/images/team-vignesh.webp",
      },
      {
        name: "Dr. Sudhanshi",
        role: "Musculoskeletal Physiotherapist",
        degree: "Master's in Musculoskeletal Sciences, Manipal University",
        image: "/images/team-sudhanshi.webp",
      },
      {
        name: "Dr. Rajashri",
        role: "Physiotherapist",
        degree: "",
        image: "/images/team-rajashri.webp",
      },
      {
        name: "Dr. Chhaya",
        role: "Physiotherapist, orthopaedic and musculoskeletal rehab",
        degree: "",
        image: "/images/team-chhaya.webp",
      },
      {
        name: "Dr. Karthik Krishnan",
        role: "Physiotherapist",
        degree: "MPT",
        image: "/images/team-karthik.webp",
      },
    ],
  },
  founding: {
    year: "2014",
    experienceYears: "17",
  },
  social: {
    instagramHandle: "optracare",
    instagramUrl: "https://www.instagram.com/optracare/",
  },
  maps: {
    googleBusinessUrl: "https://maps.app.goo.gl/89nTYQyvZXncz7bY7",
    embedUrl: "",
  },
  features: {
    trustBadges: true,
  },
  trustBadges: [
    { id: "rating", label: "4.8★ from 467 Google reviews", confirmed: true, enabled: true },
    { id: "certified", label: "Certified MSK physios", confirmed: true, enabled: true },
    { id: "same-day", label: "Same-day appointments", confirmed: true, enabled: true },
    { id: "patients", label: "NCAHP registered lead physio", confirmed: true, enabled: true },
    { id: "no-referral", label: "No referral needed", confirmed: true, enabled: true },
  ],
  legalLastUpdated: "27 Nov 2026",
  serviceArea: ["Bengaluru", "Koramangala", "HSR Layout", "BTM Layout", "Ejipura", "Indiranagar"],
  agencyCredit: {
    beforeLink: "Powered by ",
    name: "Automize Media Labs",
    href: "https://www.automizemedialabs.com/",
  },
});

export type Site = z.infer<typeof siteSchema>;

export const activeTrustBadges = site.features.trustBadges
  ? site.trustBadges.filter((badge) => badge.enabled)
  : [];

export const leadLanguages = site.team.lead.languages
  ? site.team.lead.languages
      .split(",")
      .map((language) => language.trim())
      .filter(Boolean)
  : [];
export const leadRegistrationDisplay = site.team.lead.registration
  ? `${site.team.lead.registrationLabel} ${site.team.lead.registration}`
  : "";
export const leadProfessionalSummary = [
  site.team.lead.name,
  site.team.lead.qualification,
  site.team.lead.professionalTitle,
  leadRegistrationDisplay,
]
  .filter(Boolean)
  .join(", ");

export const telHref = `tel:${site.contact.phoneE164}`;
export const whatsappBaseUrl = `https://wa.me/${site.contact.whatsappDigits}`;
