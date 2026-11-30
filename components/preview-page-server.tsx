import { PreviewRuntime } from "@/components/preview-page";
import { getPreviewAssets } from "@/lib/preview";

const renderOptimizationCss = `
main#top>section:not(#hero):not(#guide){content-visibility:auto;contain-intrinsic-height:auto 900px}
main#top>div#book{content-visibility:auto;contain-intrinsic-height:auto 500px}
`;

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] || "";
}

export function PreviewPage({ slug }: { slug: string }) {
  const assets = getPreviewAssets(slug);
  const priorityImage = assets.html.match(/<img[^>]*fetchpriority="high"[^>]*>/)?.[0] || "";
  const imageSrc = priorityImage ? attr(priorityImage, "src") : "";
  const imageSrcset = priorityImage ? attr(priorityImage, "srcset") : "";
  const imageSizes = priorityImage ? attr(priorityImage, "sizes") : "";
  return (
    <>
      {imageSrc ? <link rel="preload" as="image" href={imageSrc} imageSrcSet={imageSrcset || undefined} imageSizes={imageSizes || undefined} fetchPriority="high" /> : null}
      <style dangerouslySetInnerHTML={{ __html: assets.css + renderOptimizationCss }} />
      <main id="top" dangerouslySetInnerHTML={{ __html: assets.html }} />
      <div dangerouslySetInnerHTML={{ __html: assets.symbols }} />
      <PreviewRuntime script={assets.script} slug={slug} />
    </>
  );
}
