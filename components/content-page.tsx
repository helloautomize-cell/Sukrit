import { JsonLd } from "@/components/JsonLd";
import { PreviewPage } from "@/components/preview-page-server";
import { contentPages, type ContentPage } from "@/lib/content";
import { pageSchemaGraph } from "@/lib/seo/schema";

export function ContentPageView({ page }: { page: ContentPage }) {
  return (
    <>
      <PreviewPage slug={page.slug} />
      <JsonLd data={pageSchemaGraph(page, contentPages)} />
    </>
  );
}
