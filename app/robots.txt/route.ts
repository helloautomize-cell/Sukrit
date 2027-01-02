import { site } from "@/lib/site";

export const dynamic = "force-static";

// Search engines, AI search and AI assistants that may read the whole site.
// A named group replaces the "*" group, so every group repeats the same rules.
const namedBots = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "Amazonbot",
  "MistralAI-User",
  "CCBot",
];

const indexable =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

const rules = ["Allow: /", "Disallow: /api/", "Disallow: /webhooks"];

export function GET() {
  const lines = indexable
    ? [
        "User-agent: *",
        ...rules,
        "",
        ...namedBots.map((bot) => `User-agent: ${bot}`),
        ...rules,
        "",
        `Sitemap: https://${site.domain}/sitemap.xml`,
        "",
      ]
    : ["User-agent: *", "Disallow: /", ""];
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
