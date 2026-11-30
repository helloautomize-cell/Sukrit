import { articleSlugs, contentPages, legalSlugs, spineSlugs, sportsSlugs, treatmentSlugs } from "@/lib/content";
import { site } from "@/lib/site";

const base = `https://${site.domain}`;

function clean(text: string) {
  return text
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#*_`>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function factsParagraph() {
  return `${site.name} is a physiotherapy clinic on 80 Feet Road in Koramangala, Bengaluru, led by ${site.team.lead.name}, ${site.team.lead.qualification}. The clinic treats spine and joint pain, sports injuries and post-surgery rehabilitation through one-to-one physiotherapy. Hours are Monday to Saturday, 8 am to 8 pm; Sunday closed. Phone and WhatsApp: ${site.contact.phoneDisplay}.`;
}

function pageLine(slugs: Set<string>, title: string) {
  const pages = contentPages.filter((page) => slugs.has(page.slug));
  if (!pages.length) return "";
  return `\n## ${title}\n${pages.map((page) => `- [${page.navLabel}](${base}${page.route}): ${page.metaDescription}`).join("\n")}\n`;
}

export function buildLlmsTxt() {
  const hubs = new Set(["spine-and-joint-care", "sports-physiotherapy", "treatments", "team", "patient-guide", "visit"]);
  return `${site.agencyCredit.beforeLink}${site.agencyCredit.name}

# ${site.name}

> ${factsParagraph()}
> Content reviewed by ${site.team.lead.name}, ${site.team.lead.qualification}, Physiotherapist. Registration details are confirmed at launch.

Full content of every page in one file: ${base}/llms-full.txt
Markdown mirrors are available by adding .md to a page path, for example ${base}/back-pain.md

## Key facts
- Name: ${site.name}
- Specialty: physiotherapy, musculoskeletal rehabilitation and sports injury rehabilitation
- Address: ${site.address.full}
- Phone and WhatsApp: ${site.contact.phoneDisplay}
- Hours: ${site.hoursDisplay}
- Consultation fee: shared at the time of booking
- Directions: ${site.maps.googleBusinessUrl}

## Questions patients ask, and the page that answers each
- What should I do for lower back pain?: ${base}/back-pain/
- When is back pain serious?: ${base}/back-pain/
- What helps neck pain and tech neck?: ${base}/neck-pain/
- What is sciatica and when should I worry?: ${base}/sciatica/
- Do most slipped discs need surgery?: ${base}/slipped-disc/
- How does frozen shoulder recover?: ${base}/frozen-shoulder/
- Why do my knees hurt on stairs?: ${base}/knee-pain/
- What happens after an ACL injury?: ${base}/acl-knee-injuries/
- How do I stop repeat ankle sprains?: ${base}/ankle-sprain/
- Can physiotherapy help running injuries?: ${base}/running-injuries/
- What happens in a first physiotherapy visit?: ${base}/visit/
- How do I book or change an appointment?: ${base}/appointments-cancellations/

## Which physiotherapist for pain or injury
A physiotherapist assesses movement, strength, joints and nerves, then treats pain and injury with manual therapy, exercise and rehabilitation planning. See a physiotherapist directly for back, neck, joint, muscle, tendon, sports and post-surgery problems when there are no emergency warning signs.

## Words patients use
- physiotherapist: physio, physical therapist
- slipped disc: disc bulge, herniated disc, sciatica
- runner's knee: knee pain when running, patellofemoral pain
- frozen shoulder: stiff shoulder, adhesive capsulitis
- dry needling: trigger point needling

${pageLine(hubs, "Main pages")}${pageLine(spineSlugs, "Spine and joint conditions")}${pageLine(sportsSlugs, "Sports injury conditions")}${pageLine(treatmentSlugs, "Treatments")}${pageLine(articleSlugs, "Patient guide articles")}${pageLine(legalSlugs, "Policies")}
## Contact
- [Visit and book](${base}/visit/)
- WhatsApp: ${base}/visit/
- Google Business Profile: ${site.maps.googleBusinessUrl}
`;
}

export function buildLlmsFullTxt() {
  const blocks = contentPages
    .filter((page) => page.slug !== "404")
    .map((page) => {
      const type = treatmentSlugs.has(page.slug)
        ? "Treatment"
        : spineSlugs.has(page.slug) || sportsSlugs.has(page.slug)
          ? "Condition"
          : articleSlugs.has(page.slug)
            ? "Guide"
            : legalSlugs.has(page.slug)
              ? "Policy"
              : "Page";
      return `${"=".repeat(72)}\nPAGE TYPE: ${type}: ${page.navLabel}\nURL: ${base}${page.route}\nLast reviewed: 27 Nov 2026\n\n${clean(page.rawMarkdown)}\n`;
    });
  return `${factsParagraph()}\nConsultation fee: shared at the time of booking.\n\n${blocks.join("\n")}\nReviewed by ${site.team.lead.name}, ${site.team.lead.qualification}, Physiotherapist. Registration details are confirmed at launch.\n`;
}
