import {
  articleSlugs,
  contentPages,
  legalSlugs,
  spineSlugs,
  sportsSlugs,
  treatmentSlugs,
  type ContentPage,
} from "@/lib/content";
import { contentPageOrder, pageKind } from "@/lib/page-groups";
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

function orderedContentPages() {
  const rank = new Map(contentPageOrder.map((slug, index) => [slug, index]));
  return contentPages
    .filter((page) => page.slug !== "404")
    .sort(
      (a, b) =>
        (rank.get(a.slug) ?? contentPageOrder.length) -
          (rank.get(b.slug) ?? contentPageOrder.length) || a.slug.localeCompare(b.slug),
    );
}

function displayLabel(page: ContentPage) {
  return page.slug === "index" ? "Home" : page.navLabel;
}

function pageLines(slugs: Iterable<string>) {
  return orderedPages(slugs)
    .map((page) => `- [${displayLabel(page)}](${markdownMirror(page)}): ${page.metaDescription}`)
    .join("\n");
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
    page.medicallyReviewed
      ? `Medically reviewed by: ${leadProfessionalSummary}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildLlmsTxt() {
  const mainPages = new Set([
    "index",
    "spine-and-joint-care",
    "sports-physiotherapy",
    "treatments",
    "patient-guide",
    "team",
    "visit",
  ]);
  return `# ${site.name}

> ${site.name} provides one-to-one spine, joint and sports physiotherapy in Koramangala, Bengaluru. Care is led by ${site.team.lead.name}, ${site.team.lead.qualification}, ${site.team.lead.professionalTitle}. This file is a curated map of the clinic's machine-readable pages.

Base URL: ${base}/

The Markdown links below are concise machine-readable mirrors. Canonical HTML pages use the same paths without the .md suffix, except that the home page is ${base}/. Clinical content is educational, is not a diagnosis, and should be interpreted together with the visible medical-review note on each page.

## Clinic facts
- Specialty: physiotherapy, musculoskeletal rehabilitation and sports injury rehabilitation
- Address: ${site.address.full}
- Phone and WhatsApp: ${site.contact.phoneDisplay}
- Hours: ${site.hoursDisplay}
- Lead physiotherapist: ${site.team.lead.name}, ${site.team.lead.qualification}, ${site.team.lead.role}
- Professional registration: ${leadRegistrationDisplay}
- Languages spoken by Dr. Sukrit: ${languageListSentence()}
- Booking: no referral is needed; consultation fees are shared at the time of booking
- Full content file: ${base}/llms-full.txt

## Start here
${pageLines(mainPages)}

## Spine and joint conditions
${pageLines(spineSlugs)}

## Sports injury conditions
${pageLines(sportsSlugs)}

## Treatments
${pageLines(treatmentSlugs)}

## Patient guide articles
${pageLines(articleSlugs)}
- [Patient guide RSS feed](${base}/patient-guide/feed.xml): machine-readable feed for new and updated patient-guide articles.

## Policies and patient information
${pageLines(legalSlugs)}

## Questions patients ask
- [What should I do for lower back pain?](${base}/back-pain.md): causes, red flags, self-care and physiotherapy treatment.
- [What helps neck pain and tech neck?](${base}/neck-pain.md): symptom patterns, serious signs and recovery options.
- [What is sciatica and when should I worry?](${base}/sciatica.md): nerve pain explanation, red flags and treatment.
- [Do most slipped discs need surgery?](${base}/slipped-disc.md): disc terminology, recovery and when surgery is considered.
- [How does frozen shoulder recover?](${base}/frozen-shoulder.md): stages, expected progress and physiotherapy.
- [Why do my knees hurt on stairs?](${base}/knee-pain.md): common causes, assessment and treatment.
- [What happens after an ACL injury?](${base}/acl-knee-injuries.md): injury assessment, rehabilitation and return-to-sport context.
- [How do I stop repeat ankle sprains?](${base}/ankle-sprain.md): rehabilitation, balance work and prevention.
- [Can physiotherapy help running injuries?](${base}/running-injuries.md): load management, strength and return to running.
- [What happens in a first physiotherapy visit?](${base}/visit.md): appointment flow, location, hours and contact options.
- [How do I book or change an appointment?](${base}/appointments-cancellations.md): booking, cancellation and rescheduling policy.

## Contact and directions
- [Visit and book](${base}/visit.md): contact details, hours and appointment information.
- [Google Business Profile](${site.maps.googleBusinessUrl}): directions and map listing.
- [Instagram](${site.social.instagramUrl}): the clinic's public Instagram profile.
`;
}

export function buildLlmsFullTxt() {
  const pages = orderedContentPages();
  const blocks = pages.map((page) => {
    const editorial = editorialLines(page);
    return `${"=".repeat(72)}
# ${page.h1}

Page type: ${pageType(page)}
Canonical URL: ${base}${page.route}
Markdown mirror: ${markdownMirror(page)}
Description: ${page.metaDescription}
${editorial ? `${editorial}\n` : ""}Visible FAQ count: ${page.faqs.length}

${cleanMarkdown(page.markdown)}
`;
  });

  return `# ${site.name} — complete content export

> ${factsParagraph()}

Base URL: ${base}/

This file combines the indexable public pages on ${site.domain}. Markdown mirrors for individual pages are available by replacing a trailing slash with .md, for example ${base}/back-pain.md. The content is educational and does not replace assessment, diagnosis or urgent medical care.

## Page index
${pages
  .map(
    (page) =>
      `- [${displayLabel(page)}](${markdownMirror(page)}): ${pageType(page)} — ${page.metaDescription}`,
  )
  .join("\n")}

${blocks.join("\n")}
`;
}
