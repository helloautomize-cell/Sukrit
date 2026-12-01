import { PreviewRuntime } from "@/components/preview-page";
import { sharedAnswerAssets } from "@/lib/answers";

export function AnswerPageView({ html, runtimeSlug }: { html: string; runtimeSlug: string }) {
  const assets = sharedAnswerAssets();
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: assets.css }} />
      <main id="top" dangerouslySetInnerHTML={{ __html: html }} />
      <div dangerouslySetInnerHTML={{ __html: assets.symbols }} />
      <PreviewRuntime script={assets.script} slug={runtimeSlug} />
    </>
  );
}
