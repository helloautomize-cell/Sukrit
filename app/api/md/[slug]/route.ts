import { NextResponse } from "next/server";
import { contentPages, getContentPage } from "@/lib/content";
import { pageType, withoutUnconfirmedTrustClaims } from "@/lib/llms";
import { absoluteUrl, SITE_URL } from "@/lib/seo/url";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return contentPages.filter((page) => page.slug !== "404").map((page) => ({ slug: page.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page || page.slug === "404") return new NextResponse("Not found", { status: 404 });
  const context = [
    `Canonical: ${absoluteUrl(page.route)}`,
    `Page type: ${pageType(page)}`,
    page.datePublished ? `Published: ${page.datePublished}` : "",
    page.dateModified ? `Updated: ${page.dateModified}` : "",
    page.lastReviewed ? `Last reviewed: ${page.lastReviewed}` : "",
    page.medicallyReviewed
      ? `Medically reviewed by: ${site.team.lead.name}, ${site.team.lead.qualification}, ${site.team.lead.professionalTitle}`
      : "",
  ]
    .filter(Boolean)
    .map((line) => `> ${line}`)
    .join("\n");
  const body = `# ${page.h1}\n\n${context}\n\n---\n\n${withoutUnconfirmedTrustClaims(page.markdown)}\n`;
  return new NextResponse(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-robots-tag": "noindex",
      link: `<${absoluteUrl(page.route)}>; rel="canonical", <${SITE_URL}/llms.txt>; rel="describedby"`,
    },
  });
}
