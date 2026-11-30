import { site } from "@/lib/site";

const searchBots = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Bingbot",
  "Applebot",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "Baiduspider",
];

const aiTrainingBots = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "CCBot",
  "cohere-ai",
  "Meta-ExternalAgent",
  "Amazonbot",
  "Bytespider",
  "DiffBot",
  "Google-Extended",
  "Applebot-Extended",
];

const aiSearchAndFetchBots = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "MistralAI-User",
  "YouBot",
  "Google-CloudVertexBot",
  "Gemini-Deep-Research",
  "GoogleAgent-Mariner",
  "Meta-ExternalFetcher",
];

const previewBots = [
  "facebookexternalhit",
  "Twitterbot",
  "LinkedInBot",
  "Slackbot",
  "WhatsApp",
  "TelegramBot",
  "Discordbot",
];

const indexable =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

function botGroup(bot: string) {
  return ["", `User-agent: ${bot}`, "Allow: /", "Disallow: /api/"];
}

export function GET() {
  const base = `https://${site.domain}`;
  const lines = [
    `# ${site.name} robots policy`,
    `# Machine-readable AI guide: ${base}/llms.txt`,
    `# Complete Markdown export: ${base}/llms-full.txt`,
    "",
    "User-agent: *",
    ...(indexable
      ? ["Content-Signal: search=yes, ai-input=yes, ai-train=yes", "Allow: /", "Disallow: /api/"]
      : ["Disallow: /"]),
  ];

  if (indexable) {
    lines.push("", "# Search and indexing crawlers");
    for (const bot of searchBots) lines.push(...botGroup(bot));
    lines.push("", "# AI training crawlers");
    for (const bot of aiTrainingBots) lines.push(...botGroup(bot));
    lines.push("", "# AI search, answer and user-triggered fetchers");
    for (const bot of aiSearchAndFetchBots) lines.push(...botGroup(bot));
    lines.push("", "# Link-preview fetchers");
    for (const bot of previewBots) lines.push(...botGroup(bot));
  }

  lines.push("", `Sitemap: ${base}/sitemap.xml`, "");
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
