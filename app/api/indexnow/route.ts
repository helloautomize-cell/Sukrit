import { NextResponse } from "next/server";
import { contentPages } from "@/lib/content";
import { site } from "@/lib/site";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const host = `https://${site.domain}`;
  const urlList = contentPages
    .filter((page) => page.slug !== "404")
    .map((page) => `${host}${page.route}`);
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
