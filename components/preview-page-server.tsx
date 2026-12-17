import { PreviewRuntime } from "@/components/preview-page";
import { getPreviewAssets } from "@/lib/preview";
import { applyTrustBlocks } from "@/lib/trust-blocks";

function attr(tag: string, name: string) {
  return tag.match(new RegExp(`${name}="([^"]*)"`))?.[1] || "";
}

export function PreviewPage({ slug, runtimeSlug }: { slug: string; runtimeSlug?: string }) {
  const assets = getPreviewAssets(slug);
  const html = applyTrustBlocks(assets.html);
  const priorityImage = html.match(/<img[^>]*fetchpriority="high"[^>]*>/)?.[0] || "";
  const imageSrc = priorityImage ? attr(priorityImage, "src") : "";
  const imageSrcset = priorityImage ? attr(priorityImage, "srcset") : "";
  const imageSizes = priorityImage ? attr(priorityImage, "sizes") : "";
  return (
    <>
      {imageSrc ? (
        <link
          rel="preload"
          as="image"
          href={imageSrc}
          imageSrcSet={imageSrcset || undefined}
          imageSizes={imageSizes || undefined}
          fetchPriority="high"
        />
      ) : null}
      <style dangerouslySetInnerHTML={{ __html: assets.css }} />
      <main id="top" dangerouslySetInnerHTML={{ __html: html }} />
      <div dangerouslySetInnerHTML={{ __html: assets.symbols }} />
      <PreviewRuntime script={assets.script} slug={runtimeSlug || slug} />
    </>
  );
}
