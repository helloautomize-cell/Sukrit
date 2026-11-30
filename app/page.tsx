import type { Metadata } from "next";
import { ContentPageView } from "@/components/content-page";
import { getContentPage } from "@/lib/content";
import { site } from "@/lib/site";

const page = getContentPage("index")!;

export const metadata: Metadata = {
  title: { absolute: page.seoTitle },
  description: page.metaDescription,
  alternates: {
    canonical: `https://${site.domain}/`,
    languages: {
      "en-IN": `https://${site.domain}/`,
      "x-default": `https://${site.domain}/`,
    },
    types: { "text/markdown": `https://${site.domain}/index.md` },
  },
};

export default function Home() {
  return <ContentPageView page={page} />;
}
