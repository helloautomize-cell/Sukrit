import fs from "node:fs";
import path from "node:path";
import { getPreviewAssets } from "@/lib/preview";
import { withPrivacyLink, withRelatedTreatment } from "@/lib/page-lines";
import { leadRegistrationDisplay } from "@/lib/site";

const answersDir = path.join(process.cwd(), "data", "answers");

export type AnswerMeta = {
  slug: string;
  n: number;
  title: string;
  description: string;
  h1: string;
  date: string;
  category: string;
  tag: string;
  icon: string;
  minutes: number;
  keyword: string;
};

export const answers: AnswerMeta[] = JSON.parse(
  fs.readFileSync(path.join(answersDir, "index.json"), "utf8"),
) as AnswerMeta[];

export const answersBySlug = new Map(answers.map((answer) => [answer.slug, answer]));

export function getAnswer(slug: string) {
  return answersBySlug.get(slug);
}

const htmlCache = new Map<string, string>();

function readHtml(file: string) {
  const cached = htmlCache.get(file);
  if (cached !== undefined) return cached;
  const html = fs.readFileSync(path.join(answersDir, `${file}.html`), "utf8");
  htmlCache.set(file, html);
  return html;
}

// The call-back form and booking section are shared by every answer page.
const sharedTail = withPrivacyLink(fs.readFileSync(path.join(answersDir, "_tail.html"), "utf8"));

function withTail(html: string, page: string) {
  return `${html}\n\n${sharedTail.replace("__PAGE__", page)}`;
}

export function answerHtml(slug: string) {
  return withTail(withRelatedTreatment(readHtml(slug), `answers/${slug}`), `answers/${slug}`);
}

function decode(text: string) {
  return text
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();
}

export function answerQuick(slug: string) {
  const match = readHtml(slug).match(
    /<div class="ar-take[^"]*">\s*<b>[^<]*<\/b>\s*<p>([\s\S]*?)<\/p>/,
  );
  return match ? decode(match[1]) : "";
}

export function answerFaqs(slug: string) {
  return [
    ...readHtml(slug).matchAll(
      /<details[^>]*>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/g,
    ),
  ].map((match) => ({ question: decode(match[1]), answer: decode(match[2]) }));
}

// Sources listed on the page, with the PubMed, DOI or guideline link where one is given.
export function answerRefs(slug: string) {
  const list = readHtml(slug).match(/<ol class="[^"]*ans-refs[^"]*">([\s\S]*?)<\/ol>/)?.[1] || "";
  return [...list.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((match) => ({
    name: decode(match[1].replace(/<a [^>]*>[\s\S]*?<\/a>/g, "")),
    url: match[1].match(/href="([^"]+)"/)?.[1],
  }));
}

function esc(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
}

function cardIcon(slug: string) {
  const svg = readHtml(slug).match(/<svg class="ans-hi-svg"[\s\S]*?<\/svg>/)?.[0] || "";
  return svg.replace('class="ans-hi-svg"', 'class="ans-im-svg"');
}

const topics: [string, string][] = [
  ["back", "Back, sciatica and disc"],
  ["neck", "Neck and headaches"],
  ["sport", "Sports injuries"],
  ["desk", "Desk work and strain"],
  ["surgery", "Surgery and home care"],
  ["treat", "Treatments"],
  ["joints", "Joints and children"],
];

function listingBody() {
  const ordered = [...answers].sort((a, b) => b.date.localeCompare(a.date));
  const chips = [["all", "All topics"], ...topics]
    .map(
      ([tag, label]) =>
        `<button type="button" data-f="${tag}" aria-pressed=${tag === "all" ? "true" : "false"}>${esc(label)}</button>`,
    )
    .join("");
  const cards = ordered
    .map((a) => {
      const search = `${a.h1} ${a.description} ${a.keyword} ${a.category}`.toLowerCase();
      const day = Number(a.date.slice(-2));
      return `<a class="gd-card rv" href="/answers/${a.slug}/" data-t="${a.tag}" data-s="${esc(search)}"><div class="gd-im ans-im" aria-hidden="true">${cardIcon(a.slug)}</div><div class="gd-tx"><small>${esc(a.category)} · ${day} Nov 2026</small><b>${esc(a.h1)}</b><p>${esc(a.description)}</p><span class="gd-go">Read the answer <svg class="ico"><use href="#i-arrow"/></svg></span></div></a>`;
    })
    .join("");
  return `<section class="gd-hero"><div class="in">
  <nav class="crumbs rv" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span><span aria-current="page">Answers</span></nav>
  <div class="gd-hg"><div><h1 class="ar-h1"><span class="line-mask"><span style="--d:.1s">Straight answers</span></span><span class="line-mask"><span style="--d:.22s"><em class="sf">to your physio questions.</em></span></span></h1><p class="ar-dek rv">The questions patients ask us most, about back and neck pain, sports injuries, desk work, surgery and our treatments. Each answer is written and reviewed by Dr. Sukrit Debnath, MPT${leadRegistrationDisplay ? ` (${leadRegistrationDisplay})` : ""}.</p></div>
  <div class="gd-search rv"><label for="gd-q">What do you want to ask?</label><div><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg><input id="gd-q" type="search" placeholder="Try sciatica, ankle, laptop, insoles" autocomplete="off"></div><div class="gd-chips" role="group" aria-label="Filter by topic">${chips}</div></div></div>
</div></section>
<section class="sec" style="padding-top:24px"><div class="in"><div class="sec-head"><div><span class="eyebrow rv">${answers.length} answers</span><h2 class="rv">Ask, then <em class="ac">understand.</em></h2></div><p class="lede rv">Short, clear answers first, then the detail: what is going on, what helps, how long it takes and when to see a doctor.</p></div>
  <div class="gd-grid ans-grid" id="gd-arts">${cards}</div><p class="gd-empty" id="gd-empty" hidden>Nothing matches yet. Try another word, or <a href="#callback">ask us directly</a>.</p></div></section>`;
}

export function answersListingHtml() {
  return withTail(listingBody(), "answers");
}

// Answer pages share the patient guide's styles, icons and page script so they look and behave the same.
export function sharedAnswerAssets() {
  const { css, symbols, script } = getPreviewAssets("patient-guide");
  return { css: css + answerCss, symbols, script };
}

const answerCss = `
.ans-hi{display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;max-height:440px;background:linear-gradient(145deg,#EAF1FF 0%,#F2FBF3 100%);border:1px solid var(--line);color:var(--blue)}
.ans-hi-svg{width:46%;height:46%}
.ans-av{display:flex;align-items:center;justify-content:center;width:48px;height:48px;border-radius:50%;background:#EAF1FF;color:var(--blue);flex:none}
.ans-av-svg{width:26px;height:26px}
.ans-im{display:flex;align-items:center;justify-content:center;aspect-ratio:16/9;background:linear-gradient(145deg,#EAF1FF 0%,#F2FBF3 100%);color:var(--blue);border-bottom:1px solid var(--line)}
.ans-im-svg{width:72px;height:72px;transition:transform .3s}
.gd-card:hover .ans-im-svg{transform:scale(1.08)}
.ans-grid{grid-template-columns:repeat(3,1fr)}
.ans-grid .gd-tx b{font-size:1.15rem;line-height:1.3}
.ans-refs li{font-size:.92rem;color:var(--ink-2)}
.ans-ref-link{color:var(--blue);font-weight:700;white-space:nowrap}
.ans-ldph{display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#0B5CE0 0%,#0A2A5E 100%);color:#fff;position:relative}
.ans-ld-svg{width:34%;height:34%;opacity:.9}
@media (max-width:1000px){.ans-grid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:760px){.ans-grid{grid-template-columns:1fr}.ans-hi{aspect-ratio:16/10}.ans-hi-svg{width:30%;height:30%}}
`;
