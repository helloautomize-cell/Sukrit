import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import lastmod from "@/data/lastmod.json";
import { answers } from "@/lib/answers";
import { contentPages, type ContentPage } from "@/lib/content";
import { contentPageOrder, pageKind } from "@/lib/page-groups";
import { absoluteUrl } from "@/lib/seo/url";

const fallbackDate = "2026-11-27";
const lastmodCache = new Map<string, string>();

// The host builds from a shallow clone. Its oldest commit seems to touch every file,
// so that commit's date is not real and is ignored.
const shallowCommits = (() => {
  try {
    return new Set(
      fs.readFileSync(path.join(process.cwd(), ".git", "shallow"), "utf8").split(/\s+/),
    );
  } catch {
    return new Set<string>();
  }
})();

function gitDateFor(slug: string) {
  if (lastmodCache.has(slug)) return lastmodCache.get(slug)!;
  let value = "";
  try {
    const [hash, date] = execFileSync(
      "git",
      ["log", "-1", "--format=%H %cs", "--", `content/${slug}.md`, `data/pages/${slug}.json`],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    )
      .trim()
      .split(" ");
    value = shallowCommits.has(hash) ? "" : date || "";
  } catch {
    value = "";
  }
  lastmodCache.set(slug, value);
  return value;
}

// data/lastmod.json holds the last edit date of each page, for builds without the full history.
function lastModifiedFor(page: ContentPage) {
  return (
    gitDateFor(page.slug) ||
    (lastmod as Record<string, string>)[page.slug] ||
    page.dateModified ||
    page.lastReviewed ||
    fallbackDate
  );
}

function imagesFor(page: ContentPage) {
  return page.images
    .filter((image) => image.src.startsWith("/images/"))
    .slice(0, page.slug === "team" ? 24 : 12)
    .map((image) => absoluteUrl(image.src));
}

function crawlHints(
  page: ContentPage,
): Pick<MetadataRoute.Sitemap[number], "changeFrequency" | "priority"> {
  switch (pageKind(page.slug)) {
    case "home":
      return { changeFrequency: "weekly", priority: 1 };
    case "collection":
      return { changeFrequency: "weekly", priority: 0.9 };
    case "condition":
    case "treatment":
      return { changeFrequency: "monthly", priority: 0.85 };
    case "article":
      return { changeFrequency: "monthly", priority: 0.75 };
    case "contact":
    case "profile":
      return { changeFrequency: "monthly", priority: 0.8 };
    case "legal":
      return { changeFrequency: "yearly", priority: 0.3 };
    default:
      return { changeFrequency: "monthly", priority: 0.6 };
  }
}

function orderedSitemapPages() {
  const rank = new Map(contentPageOrder.map((slug, index) => [slug, index]));
  return contentPages
    .filter((page) => page.slug !== "404")
    .sort(
      (a, b) =>
        (rank.get(a.slug) ?? contentPageOrder.length) -
          (rank.get(b.slug) ?? contentPageOrder.length) || a.slug.localeCompare(b.slug),
    );
}

function answerEntries(): MetadataRoute.Sitemap {
  const latest = answers.reduce(
    (max, answer) => (answer.date > max ? answer.date : max),
    fallbackDate,
  );
  return [
    {
      url: absoluteUrl("/answers/"),
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    ...answers.map((answer) => ({
      url: absoluteUrl(`/answers/${answer.slug}/`),
      lastModified: answer.date,
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
  ];
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...orderedSitemapPages().map((page) => ({
      url: absoluteUrl(page.route),
      lastModified: lastModifiedFor(page),
      ...crawlHints(page),
      images: imagesFor(page),
    })),
    ...answerEntries(),
  ];
}
