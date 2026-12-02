import fs from "node:fs";
import path from "node:path";

const pagesDir = path.join(process.cwd(), "data", "pages");
const cache = new Map<string, PreviewPageAssets>();

export type PreviewPageAssets = {
  css: string;
  symbols: string;
  html: string;
  script: string;
};

export function getPreviewAssets(slug: string): PreviewPageAssets {
  const cached = cache.get(slug);
  if (cached) return cached;
  const assets = JSON.parse(
    fs.readFileSync(path.join(pagesDir, `${slug}.json`), "utf8"),
  ) as PreviewPageAssets;
  cache.set(slug, assets);
  return assets;
}
