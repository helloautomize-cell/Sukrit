import { site } from "@/lib/site";

const bots = [
  "Googlebot",
  "Googlebot-Image",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Amazonbot",
  "CCBot",
  "cohere-ai",
  "MistralAI-User",
  "YouBot",
  "DiffBot",
  "Bytespider",
];

const indexable = process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export function GET() {
  const base = `https://${site.domain}`;
  const lines = [
    `# Built & Marketed by ${site.agencyCredit.name}`,
    "User-agent: *",
    ...(indexable ? ["Allow: /", "Disallow: /api/"] : ["Disallow: /"]),
  ];
  if (indexable) {
    for (const bot of bots) lines.push("", `User-agent: ${bot}`, "Allow: /", "Disallow: /api/");
  }
  lines.push("", `Sitemap: ${base}/sitemap.xml`, `# LLM guide: ${base}/llms.txt`, `# Full content: ${base}/llms-full.txt`, "");
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
