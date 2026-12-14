import { articleSlugs, contentPages } from "@/lib/content";
import { leadRegistrationDisplay, site } from "@/lib/site";

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rfc2822Date(iso?: string) {
  if (!iso) return "Fri, 27 Nov 2026 08:00:00 +0530";
  const d = new Date(`${iso}T02:30:00Z`);
  if (Number.isNaN(d.getTime())) return "Fri, 27 Nov 2026 08:00:00 +0530";
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = days[d.getUTCDay()];
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const mon = months[d.getUTCMonth()];
  const yyyy = d.getUTCFullYear();
  return `${day}, ${dd} ${mon} ${yyyy} 08:00:00 +0530`;
}

export function GET() {
  const base = `https://${site.domain}`;
  const articles = contentPages.filter((page) => articleSlugs.has(page.slug));
  const items = articles
    .map(
      (page) =>
        `<item><title>${escapeXml(page.seoTitle)}</title><link>${base}${page.route}</link><guid>${base}${page.route}</guid><pubDate>${rfc2822Date(page.datePublished)}</pubDate><description>${escapeXml(page.metaDescription)}</description><content:encoded><![CDATA[${page.plainText}]]></content:encoded></item>`,
    )
    .join("");
  const reviewer = `${site.team.lead.name}, ${site.team.lead.qualification}${leadRegistrationDisplay ? ` (${leadRegistrationDisplay})` : ""}`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>OptraCare patient guide</title><link>${base}/patient-guide/</link><description>Clear answers about pain, injuries and recovery from physiotherapists, reviewed by ${escapeXml(reviewer)}.</description><language>en-IN</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
