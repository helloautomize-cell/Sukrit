import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { z } from "zod";
import {
  articleSlugs as articleSlugList,
  legalSlugs as legalSlugList,
  spineSlugs as spineSlugList,
  sportsSlugs as sportsSlugList,
  treatmentSlugs as treatmentSlugList,
} from "@/lib/page-groups";

const contentDir = path.join(process.cwd(), "content");

const frontmatterSchema = z.object({
  route: z.string().regex(/^\/(?:.*\/)?$/),
  seo_title: z.string().min(1),
  meta_description: z.string().min(1),
  nav_label: z.string().min(1),
  h1: z.string().min(1),
  words_in_preview: z.number().int().positive(),
  source_html: z.string().min(1),
});

export type ContentImage = {
  src: string;
  alt: string;
};

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type ContentPage = {
  slug: string;
  route: string;
  seoTitle: string;
  metaDescription: string;
  navLabel: string;
  h1: string;
  wordsInPreview: number;
  sourceHtml: string;
  markdown: string;
  rawMarkdown: string;
  html: string;
  plainText: string;
  faqs: { question: string; answer: string }[];
  breadcrumbs: BreadcrumbItem[];
  images: ContentImage[];
  internalLinks: string[];
  medicallyReviewed: boolean;
  lastReviewed?: string;
  datePublished?: string;
  dateModified?: string;
};

function stripFirstH1(markdown: string) {
  return markdown.replace(/(^|\n)#\s+[^\n]+\n+/, "$1");
}

function stripBreadcrumbLine(markdown: string) {
  return markdown.replace(/^\s*\[Home\]\([^\n]*\n+/, "");
}

export function transformMarkdown(markdown: string) {
  let text = stripFirstH1(stripBreadcrumbLine(markdown));
  text = text.replace(/\]\((?:\.\/)?index\.html(#[^)]+)?\)/g, "](/$1)");
  text = text.replace(/\]\(([a-z0-9-]+)\.html(#[^)]+)?\)/g, "](/$1/$2)");
  text = text.replace(/\(img\/([^)]+)\)/g, "(/images/$1)");
  text = text.replace(/\(logo\/optracare-logo-white\.svg\)/g, "(/brand/optracare-logo-white.svg)");
  return text;
}

function decodeEntities(text: string) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#x27;|&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripHtml(html: string) {
  return decodeEntities(
    html
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

const previewHtmlCache = new Map<string, string>();

function previewHtmlFor(slug: string) {
  const cached = previewHtmlCache.get(slug);
  if (cached !== undefined) return cached;
  const pagePath = path.join(process.cwd(), "data", "pages", `${slug}.json`);
  const html = fs.existsSync(pagePath)
    ? (JSON.parse(fs.readFileSync(pagePath, "utf8")) as { html?: string }).html || ""
    : "";
  previewHtmlCache.set(slug, html);
  return html;
}

function htmlAttr(tag: string, name: string) {
  return tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)`, "i"))?.[1] || "";
}

function extractFaqs(slug: string) {
  const html = previewHtmlFor(slug);
  const faqSection =
    html.match(/<section[^>]*id=["']faq["'][\s\S]*?<\/section>/i)?.[0] ||
    html.match(/<div[^>]*class=["'][^"']*ar-faq[^"']*["'][\s\S]*?<\/div>/i)?.[0] ||
    "";
  return [
    ...faqSection.matchAll(
      /<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi,
    ),
  ]
    .map((match) => ({ question: stripHtml(match[1]), answer: stripHtml(match[2]) }))
    .filter((faq) => faq.question.length > 3 && faq.answer.length > 10);
}

function extractImages(slug: string): ContentImage[] {
  const seen = new Set<string>();
  return [...previewHtmlFor(slug).matchAll(/<img\b[^>]*>/gi)]
    .map((match) => ({
      src: htmlAttr(match[0], "src"),
      alt: decodeEntities(htmlAttr(match[0], "alt")).replace(/\s+/g, " ").trim(),
    }))
    .filter((image) => {
      if (!image.src.startsWith("/images/") || seen.has(image.src)) return false;
      seen.add(image.src);
      return true;
    });
}

function extractInternalLinks(slug: string) {
  const seen = new Set<string>();
  return [...previewHtmlFor(slug).matchAll(/<a\b[^>]*>/gi)]
    .map((match) => htmlAttr(match[0], "href"))
    .filter((href) => href.startsWith("/") && !href.startsWith("//") && !href.startsWith("/api/"))
    .map((href) => href.split(/[?#]/, 1)[0])
    .filter((href) => {
      if (!href || href === "/" || seen.has(href)) return false;
      seen.add(href);
      return true;
    });
}

const months: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

function isoDate(text: string | undefined) {
  const match = text?.match(/(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/);
  if (!match) return undefined;
  const month = months[match[2].slice(0, 3).toLowerCase()];
  return month ? `${match[3]}-${month}-${match[1].padStart(2, "0")}` : undefined;
}

function extractEditorialDates(slug: string) {
  const text = stripHtml(previewHtmlFor(slug));
  const published = text.match(/Published\s+(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/i)?.[1];
  const updated = text.match(/Updated\s+(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/i)?.[1];
  const reviewed = text.match(/Last reviewed\s+(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/i)?.[1];
  return {
    datePublished: isoDate(published),
    dateModified: isoDate(updated),
    lastReviewed: isoDate(reviewed),
    medicallyReviewed: /Medically reviewed by\s+(Dr\.?\s+)?Sukrit Debnath/i.test(text),
  };
}

function breadcrumbHref(href: string) {
  const clean = href.trim();
  if (clean === "index.html" || clean === "./index.html") return "/";
  if (/^[a-z0-9-]+\.html$/i.test(clean)) return `/${clean.replace(/\.html$/i, "")}/`;
  if (clean.startsWith("/")) return clean;
  return undefined;
}

function extractBreadcrumbs(markdown: string): BreadcrumbItem[] {
  const firstLine = markdown.trimStart().split("\n", 1)[0]?.trim() || "";
  if (!firstLine.includes("/")) return [];
  return firstLine
    .split("/")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const linked = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (!linked) return { label: part };
      return { label: linked[1], href: breadcrumbHref(linked[2]) };
    });
}

function htmlToText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function loadOne(file: string): ContentPage {
  const slug = path.basename(file, ".md");
  const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
  const parsed = matter(raw);
  const fm = frontmatterSchema.parse({
    ...parsed.data,
    words_in_preview: Number(parsed.data.words_in_preview),
  });
  const markdown = transformMarkdown(parsed.content);
  const html = marked.parse(markdown, { gfm: true, breaks: false, async: false }) as string;
  return {
    slug,
    route: fm.route,
    seoTitle: fm.seo_title,
    metaDescription: fm.meta_description,
    navLabel: fm.nav_label,
    h1: fm.h1,
    wordsInPreview: fm.words_in_preview,
    sourceHtml: fm.source_html,
    markdown,
    rawMarkdown: parsed.content,
    html,
    plainText: htmlToText(html),
    faqs: extractFaqs(slug),
    breadcrumbs: extractBreadcrumbs(parsed.content),
    images: extractImages(slug),
    internalLinks: extractInternalLinks(slug),
    ...extractEditorialDates(slug),
  };
}

export const contentPages = fs
  .readdirSync(contentDir)
  .filter((file) => file.endsWith(".md"))
  .sort()
  .map(loadOne);

export const pagesBySlug = new Map(contentPages.map((page) => [page.slug, page]));
export const pagesByRoute = new Map(contentPages.map((page) => [page.route, page]));

export function getContentPage(slug: string) {
  return pagesBySlug.get(slug);
}

export function wordCount(text: string) {
  return (text.match(/[\w'’]+/g) || []).length;
}

export const legalSlugs = new Set<string>(legalSlugList);
export const spineSlugs = new Set<string>(spineSlugList);
export const sportsSlugs = new Set<string>(sportsSlugList);
export const treatmentSlugs = new Set<string>(treatmentSlugList);
export const articleSlugs = new Set<string>(articleSlugList);
