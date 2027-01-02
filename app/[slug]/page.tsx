import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentPageView } from "@/components/content-page";
import { contentPages, getContentPage } from "@/lib/content";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return contentPages
    .filter((page) => !["index", "404"].includes(page.slug))
    .map((page) => ({ slug: page.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page) return {};
  const portrait = {
    url: site.team.lead.photo,
    width: 1200,
    height: 1500,
    alt: site.team.lead.photoAlt,
  };
  return {
    ...(page.slug === "team"
      ? {
          openGraph: {
            type: "profile" as const,
            locale: "en_IN",
            siteName: site.name,
            url: page.route,
            images: [portrait],
          },
          twitter: { card: "summary_large_image" as const, images: [portrait] },
        }
      : {}),
    title: { absolute: page.seoTitle },
    description: page.metaDescription,
    alternates: {
      canonical: `https://${site.domain}${page.route}`,
      languages: {
        "en-IN": `https://${site.domain}${page.route}`,
        "x-default": `https://${site.domain}${page.route}`,
      },
      types: {
        "text/markdown": `https://${site.domain}/${page.slug}.md`,
        ...(page.slug === "patient-guide"
          ? { "application/rss+xml": `https://${site.domain}/patient-guide/feed.xml` }
          : {}),
      },
    },
  };
}

export default async function ContentRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page || ["index", "404"].includes(page.slug)) notFound();
  return <ContentPageView page={page} />;
}
