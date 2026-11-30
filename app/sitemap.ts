import { execFileSync } from "node:child_process";
import type { MetadataRoute } from "next";
import { contentPages } from "@/lib/content";
import { site } from "@/lib/site";

const fallbackDate = "2026-11-27";
const lastmodCache = new Map<string, string>();

function lastModifiedFor(slug: string) {
  if (lastmodCache.has(slug)) return lastmodCache.get(slug)!;
  let value = fallbackDate;
  try {
    value = execFileSync("git", ["log", "-1", "--format=%cs", "--", `content/${slug}.md`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() || fallbackDate;
  } catch {
    value = fallbackDate;
  }
  lastmodCache.set(slug, value);
  return value;
}

function imagesFor(html: string) {
  return [...new Set([...html.matchAll(/(?:src|href)="(\/images\/[^"?#]+\.(?:webp|jpg|png))"/g)].map((match) => `https://${site.domain}${match[1]}`))].slice(0, 8);
}

export default function sitemap(): MetadataRoute.Sitemap {
  return contentPages
    .filter((page) => page.slug !== "404")
    .map((page) => ({
      url: `https://${site.domain}${page.route}`,
      lastModified: lastModifiedFor(page.slug),
      changeFrequency: page.slug === "index" ? "weekly" : "monthly",
      priority: page.slug === "index" ? 1 : page.route.split("/").filter(Boolean).length === 1 ? 0.8 : 0.7,
      images: imagesFor(page.html),
    }));
}
