import { NextResponse } from "next/server";
import { site } from "@/lib/site";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const host = `https://${site.domain}`;
  // Runs daily after the build is live: sends only the pages edited in the last two days.
  const since = new Date(Date.now() - 2 * 86_400_000).toISOString().slice(0, 10);
  const sitemap = await (await fetch(`${host}/sitemap.xml`, { cache: "no-store" })).text();
  const urlList = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .filter((match) => (match[1].match(/<lastmod>([^<]+)/)?.[1] || "").slice(0, 10) >= since)
    .map((match) => match[1].match(/<loc>([^<]+)/)?.[1])
    .filter(Boolean);
  if (!urlList.length) return NextResponse.json({ submitted: 0 });
  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: site.domain,
      key: site.indexNowKey,
      keyLocation: `${host}/${site.indexNowKey}.txt`,
      urlList,
    }),
    cache: "no-store",
  });

  return NextResponse.json(
    { submitted: urlList.length, status: response.status },
    { status: response.ok ? 200 : 502 },
  );
}
