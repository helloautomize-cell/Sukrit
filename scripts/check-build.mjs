// Stops a production build that would block search engines: a robots.txt that
// disallows "/" or a main page that carries noindex.
import { readFile } from "node:fs/promises";
import path from "node:path";

const live =
  process.env.VERCEL_ENV === "production" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
if (!live) {
  console.log("[check-build] skipped (not a production build)");
  process.exit(0);
}

const app = path.join(process.cwd(), ".next", "server", "app");
const read = (file) => readFile(path.join(app, file), "utf8");
const errors = [];

const robots = await read("robots.txt.body");
let agents = [];
let inRules = false;
for (const line of robots.split("\n")) {
  const [key, ...rest] = line.split(":");
  const field = key.trim().toLowerCase();
  const value = rest.join(":").trim();
  if (field === "user-agent") {
    if (inRules) agents = [];
    inRules = false;
    agents.push(value.toLowerCase());
  } else if (field === "allow" || field === "disallow") {
    inRules = true;
    if (field === "disallow" && value === "/" && agents.some((a) => a === "*" || a === "googlebot"))
      errors.push(`robots.txt disallows "/" for ${agents.join(", ")}`);
  }
}

const sitemap = await read("sitemap.xml.body");
const routes = [...sitemap.matchAll(/<loc>https:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
if (routes.length < 20) errors.push(`sitemap.xml lists only ${routes.length} pages`);
for (const route of routes) {
  const file = route === "/" ? "index.html" : `${route.replace(/^\/|\/$/g, "")}.html`;
  try {
    const robotsTag = (await read(file)).match(/<meta name="robots" content="([^"]*)"/)?.[1] || "";
    if (/noindex/i.test(robotsTag)) errors.push(`${route} is in the sitemap but has noindex`);
  } catch {
    errors.push(`${route} is in the sitemap but was not built`);
  }
}

if (errors.length) {
  console.error(`[check-build] failed:\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
console.log(`[check-build] ok: ${routes.length} pages open to search engines`);
