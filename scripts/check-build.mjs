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

// A local build keeps its pages in .next/server/app, a Vercel build in .next/output.
const next = path.join(process.cwd(), ".next");
async function read(...files) {
  for (const file of files) {
    try {
      return await readFile(path.join(next, file), "utf8");
    } catch {
      // not in this layout
    }
  }
  throw new Error(`missing from the build: ${files.join(", ")}`);
}
const errors = [];

const robots = await read("output/static/robots.txt", "server/app/robots.txt.body");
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

const sitemap = await read("output/static/sitemap.xml", "server/app/sitemap.xml.body");
const routes = [...sitemap.matchAll(/<loc>https:\/\/[^/<]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
if (routes.length < 20) errors.push(`sitemap.xml lists only ${routes.length} pages`);
for (const route of routes) {
  const name = route === "/" ? "index" : route.replace(/^\/|\/$/g, "");
  try {
    const html = await read(
      `output/functions/${name}.prerender-fallback.html`,
      `server/app/${name}.html`,
    );
    const robotsTag = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] || "";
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
