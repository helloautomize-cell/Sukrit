import {
  contentPages,
  spineSlugs,
  sportsSlugs,
  treatmentSlugs,
  type ContentPage,
} from "@/lib/content";
import { pageKind } from "@/lib/page-groups";
import { leadLanguages, leadProfessionalSummary, leadRegistrationDisplay, site } from "@/lib/site";

const base = `https://${site.domain}`;

function languageListSentence() {
  if (leadLanguages.length <= 1) return leadLanguages[0] || "";
  return `${leadLanguages.slice(0, -1).join(", ")} and ${leadLanguages[leadLanguages.length - 1]}`;
}

function markdownMirror(page: ContentPage) {
  return page.slug === "index" ? `${base}/index.md` : `${base}${page.route.replace(/\/$/, "")}.md`;
}

function orderedPages(slugs: Iterable<string>) {
  const bySlug = new Map(contentPages.map((page) => [page.slug, page]));
  return [...slugs]
    .map((slug) => bySlug.get(slug))
    .filter((page): page is ContentPage => Boolean(page));
}

function displayLabel(page: ContentPage) {
  return page.slug === "index" ? "Home" : page.navLabel;
}

export function factsParagraph() {
  const registration = leadRegistrationDisplay ? ` (${leadRegistrationDisplay})` : "";
  const languages = languageListSentence() ? ` He speaks ${languageListSentence()}.` : "";
  return `${site.name} is a physiotherapy clinic on 80 Feet Road in Koramangala, Bengaluru, led by ${site.team.lead.name}, ${site.team.lead.qualification}${registration}.${languages} It provides one-to-one physiotherapy for spine and joint pain, sports injuries and post-surgery rehabilitation. Hours are ${site.hoursDisplay} Phone and WhatsApp: ${site.contact.phoneDisplay}.`;
}

export function pageType(page: ContentPage) {
  switch (pageKind(page.slug)) {
    case "condition":
      return "Condition guide";
    case "treatment":
      return "Treatment guide";
    case "article":
      return "Patient guide article";
    case "collection":
      return "Collection page";
    case "contact":
      return "Contact and booking page";
    case "profile":
      return "Team profile page";
    case "legal":
      return "Policy page";
    case "home":
      return "Home page";
    default:
      return "Page";
  }
}

export function withoutUnconfirmedTrustClaims(markdown: string) {
  const unconfirmed = site.trustBadges
    .filter((badge) => !badge.confirmed)
    .map((badge) => badge.label);
  return markdown
    .split("\n")
    .filter((line) => {
      const plain = line.replace(/[*_`]/g, "").trim();
      return !unconfirmed.some((label) => plain === label || plain === `- ${label}`);
    })
    .join("\n");
}

function cleanMarkdown(markdown: string) {
  return withoutUnconfirmedTrustClaims(markdown)
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function editorialLines(page: ContentPage) {
  return [
    page.datePublished ? `Published: ${page.datePublished}` : "",
    page.dateModified ? `Updated: ${page.dateModified}` : "",
    page.lastReviewed ? `Last reviewed: ${page.lastReviewed}` : "",
    page.medicallyReviewed ? `Medically reviewed by: ${leadProfessionalSummary}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

const whyPoints = [
  "One-to-one sessions: one physiotherapist stays with you for the whole session.",
  `${site.team.lead.name} leads the clinical team, reviews the plans and still treats patients every week.`,
  `${site.team.lead.name} trained in sports and musculoskeletal physiotherapy and in ergonomics.`,
  `The lead physiotherapist is registered with the ${site.team.lead.registrationAuthority} (${leadRegistrationDisplay}).`,
  "Two paths under one roof: spine and joint care, and sports physiotherapy.",
  "A rehab area with turf and gym equipment, inside the clinic.",
  "No doctor's referral is needed, and same-day slots are often free.",
  "Open seven days a week, with home visits in Koramangala and nearby areas for people who cannot travel.",
];

function htmlLines(slugs: Iterable<string>) {
  return orderedPages(slugs)
    .map((page) => `- [${displayLabel(page)}](${base}${page.route}): ${page.metaDescription}`)
    .join("\n");
}

function today() {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

const lead = site.team.lead;

export function buildLlmsTxt() {
  const team = site.team.others
    .map((person) => `${person.name} (${[person.role, person.degree].filter(Boolean).join(", ")})`)
    .join("; ");
  return `# ${lead.name} | ${site.name}

> ${lead.name}, ${lead.qualification}, is a physiotherapist in ${site.address.area}, ${site.address.city}, and the ${lead.role} of ${site.name}. He treats sports injuries and spine, joint and muscle pain, and is registered with the ${lead.registrationAuthority}.

Last updated: ${today()}

## Doctor
- Name: ${lead.name}
- Degree: ${lead.qualification} (Master of Physiotherapy). He is a physiotherapist, not a medical doctor.
- Registration: ${leadRegistrationDisplay}, ${lead.registrationAuthority}
- Clinic and role: ${lead.role}, ${site.name}, ${site.address.area}, ${site.address.city}
- Focus: sports injuries, spine, return to sport and ergonomics
- Languages: ${languageListSentence()}
- Official photo: ${base}${lead.photo}
- Other physiotherapists in the team: ${team}

## Why patients choose this doctor
${whyPoints.map((point) => `- ${point}`).join("\n")}

## Treatments and conditions
${htmlLines([...treatmentSlugs, ...spineSlugs, ...sportsSlugs])}

## Clinic details
- Address: ${site.address.full}
- Google Maps: ${site.maps.googleBusinessUrl}
- Phone: ${site.contact.phoneDisplay}
- WhatsApp: https://wa.me/${site.contact.whatsappDigits}
- Email: ${site.contact.email}
- Hours: ${site.hoursDisplay}
- Languages spoken by ${lead.name}: ${languageListSentence()}
- Fees: the clinic tells you the fee before you book
- Insurance: you get an itemised receipt, which you can use for a health insurance claim where your policy allows it
- Home visits: ${site.serviceArea.slice(1).join(", ")}, planned with the physiotherapist in advance

## Key pages
${htmlLines(["index", "team", "visit", "spine-and-joint-care", "sports-physiotherapy", "treatments"])}
- [Patient answers](${base}/answers/): short answers to questions patients ask
- [Full text of the main pages](${base}/llms-full.txt)

## Patient guides
- [Patient guide](${base}/patient-guide/): articles on pain, injuries, rehab and desk health, reviewed by ${lead.name}
`;
}

// Plain text of the home, doctor, contact, condition and treatment pages.
export function buildLlmsFullTxt() {
  const pages = orderedPages([
    "index",
    "team",
    "visit",
    "spine-and-joint-care",
    "sports-physiotherapy",
    "treatments",
    ...spineSlugs,
    ...sportsSlugs,
    ...treatmentSlugs,
  ]);
  const blocks = pages.map((page) => {
    const editorial = editorialLines(page);
    return `# ${page.h1}

URL: ${base}${page.route}
${editorial ? `${editorial}\n` : ""}
${cleanMarkdown(page.markdown)}
`;
  });

  return `# ${lead.name} | ${site.name}

> ${factsParagraph()}

Last updated: ${today()}
Short version: ${base}/llms.txt
Official photo of ${lead.name}: ${base}${lead.photo}

${blocks.join("\n---\n\n")}`;
}
