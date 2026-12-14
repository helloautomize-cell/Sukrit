import { articleSlugs, contentPages } from "@/lib/content";
import { leadRegistrationDisplay, site } from "@/lib/site";

function escapeXml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function GET() {
  const base = `https://${site.domain}`;
  const articles = contentPages.filter((page) => articleSlugs.has(page.slug));
  const items = articles
    .map(
      (page) =>
        `<item><title>${escapeXml(page.seoTitle)}</title><link>${base}${page.route}</link><guid>${base}${page.route}</guid><pubDate>Fri, 27 Nov 2026 08:00:00 +0530</pubDate><description>${escapeXml(page.metaDescription)}</description><content:encoded><![CDATA[${page.plainText}]]></content:encoded></item>`,
    )
    .join("");
  const reviewer = `${site.team.lead.name}, ${site.team.lead.qualification}${leadRegistrationDisplay ? ` (${leadRegistrationDisplay})` : ""}`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>OptraCare patient guide</title><link>${base}/patient-guide/</link><description>Clear answers about pain, injuries and recovery from physiotherapists, reviewed by ${escapeXml(reviewer)}.</description><language>en-IN</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { "content-type": "application/rss+xml; charset=utf-8" } });
}
