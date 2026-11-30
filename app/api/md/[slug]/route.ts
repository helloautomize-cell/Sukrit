import { NextResponse } from "next/server";
import { contentPages, getContentPage } from "@/lib/content";

export function generateStaticParams() {
  return contentPages.filter((page) => page.slug !== "404").map((page) => ({ slug: page.slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page || page.slug === "404") return new NextResponse("Not found", { status: 404 });
  const body = `# ${page.h1}\n\n${page.markdown}\n`;
  return new NextResponse(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "x-robots-tag": "noindex",
    },
  });
}
