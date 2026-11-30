import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { z } from "zod";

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
  return decodeEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function extractFaqs(slug: string) {
  const pagePath = path.join(process.cwd(), "data", "pages", `${slug}.json`);
  if (!fs.existsSync(pagePath)) return [];
  const html = (JSON.parse(fs.readFileSync(pagePath, "utf8")) as { html?: string }).html || "";
  const faqSection = html.match(/<section[^>]*id=["']faq["'][\s\S]*?<\/section>/i)?.[0] || html.match(/<div[^>]*class=["'][^"']*ar-faq[^"']*["'][\s\S]*?<\/div>/i)?.[0] || "";
  return [...faqSection.matchAll(/<details[^>]*>[\s\S]*?<summary[^>]*>([\s\S]*?)<\/summary>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?<\/details>/gi)]
    .map((match) => ({ question: stripHtml(match[1]), answer: stripHtml(match[2]) }))
    .filter((faq) => faq.question.length > 3 && faq.answer.length > 10);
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

export const legalSlugs = new Set([
  "privacy-policy",
  "terms-of-use",
  "medical-disclaimer",
  "editorial-policy",
  "patient-rights",
  "appointments-cancellations",
  "accessibility",
]);

export const spineSlugs = new Set([
  "back-pain",
  "neck-pain",
  "sciatica",
  "slipped-disc",
  "frozen-shoulder",
  "knee-pain",
  "repetitive-strain-injury",
]);

export const sportsSlugs = new Set([
  "acl-knee-injuries",
  "shoulder-injuries",
  "ankle-sprain",
  "running-injuries",
  "gym-injuries",
]);

export const treatmentSlugs = new Set([
  "manual-therapy",
  "exercise-therapy",
  "dry-needling",
  "shockwave-therapy",
  "cold-laser-therapy",
  "strength-and-conditioning",
  "post-surgery-rehab",
  "custom-insoles",
  "home-physiotherapy",
]);

export const articleSlugs = new Set([
  "identifying-and-treating-pain-from-nerve-tension",
  "myth-physical-therapy-is-only-for-injuries-and-accidents",
  "therapy-found-effective-for-carpal-tunnel-syndrome",
]);

export function breadcrumbItemsFor(slug: string, label: string) {
  if (spineSlugs.has(slug)) return [{ label: "Spine & Joint Care", href: "/spine-and-joint-care/" }, { label }];
  if (sportsSlugs.has(slug)) return [{ label: "Sports Physio", href: "/sports-physiotherapy/" }, { label }];
  if (treatmentSlugs.has(slug)) return [{ label: "Treatments", href: "/treatments/" }, { label }];
  if (articleSlugs.has(slug)) return [{ label: "Patient guide", href: "/patient-guide/" }, { label }];
  if (legalSlugs.has(slug)) return [{ label: "Legal" }, { label }];
  if (slug === "index") return [];
  return [{ label }];
}
