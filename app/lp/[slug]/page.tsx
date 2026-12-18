import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewPage } from "@/components/preview-page-server";
import { site } from "@/lib/site";

// Google Ads landing pages (forms go to the lead Sheet + email, not WhatsApp): short copies of the hub pages, kept out of search, the sitemap and the nav.
const landingPages: Record<
  string,
  { data: string; runtimeSlug: string; title: string; description: string }
> = {
  "spine-and-joint-care": {
    data: "lp-spine-and-joint-care",
    runtimeSlug: "spine-and-joint-care",
    title: "Back, Neck & Joint Pain Physiotherapy in Koramangala | OptraCare",
    description:
      "Back, neck and joint pain treated at the cause by MPT physiotherapists in Koramangala. 4.8★ from 467 Google reviews. 25% off your 1st session.",
  },
  "sports-physiotherapy": {
    data: "lp-sports-physiotherapy",
    runtimeSlug: "sports-physiotherapy",
    title: "Sports Injury Physiotherapy in Koramangala | OptraCare",
    description:
      "Sprains, tears and overuse injuries treated by sports physiotherapists in Koramangala. 4.8★ from 467 Google reviews. 25% off your 1st session.",
  },
};

export function generateStaticParams() {
  return Object.keys(landingPages).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = landingPages[slug];
  if (!page) return {};
  return {
    title: { absolute: page.title },
    description: page.description,
    robots: { index: false, follow: true },
    alternates: { canonical: `https://${site.domain}/lp/${slug}/` },
  };
}

export default async function LandingPageRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = landingPages[slug];
  if (!page) notFound();
  return <PreviewPage slug={page.data} runtimeSlug={page.runtimeSlug} leadMode="sheet" />;
}
