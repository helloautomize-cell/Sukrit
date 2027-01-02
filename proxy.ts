import { NextResponse, type NextRequest } from "next/server";

function gone() {
  return new NextResponse("Gone", {
    status: 410,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" },
  });
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const path = url.pathname.toLowerCase();
  const host = request.headers.get("host")?.toLowerCase() || "";
  const production = process.env.VERCEL_ENV === "production";
  const lastSegment = url.pathname.split("/").pop() || "";
  const needsSlash =
    !url.pathname.endsWith("/") &&
    !lastSegment.includes(".") &&
    !path.startsWith("/api/") &&
    !path.startsWith("/_next/") &&
    path !== "/webhooks";

  // Host and trailing slash are fixed together, so an old www link takes one redirect.
  if (production && host === "www.optracare.com") {
    const target = new URL(
      `${url.pathname}${needsSlash ? "/" : ""}${url.search}`,
      "https://optracare.com",
    );
    return NextResponse.redirect(target, 308);
  }

  const responsiveImage = /^\/images\/.+-(?:480|768|1200)\.(?:webp|jpg)$/;
  if (responsiveImage.test(path) && (request.headers.get("accept") || "").includes("image/avif")) {
    url.pathname = url.pathname.replace(/\.(?:webp|jpg)$/, ".avif");
    const response = NextResponse.rewrite(url);
    response.headers.set("Vary", "Accept");
    return response;
  }

  if (path === "/webhooks") {
    url.pathname = "/webhooks/";
    return NextResponse.rewrite(url);
  }

  if (needsSlash) {
    const target = new URL(request.url);
    target.pathname = `${target.pathname}/`;
    return NextResponse.redirect(target, 308);
  }

  if (
    path === "/pediatric-physiotherapy/" ||
    path === "/feed/" ||
    path.startsWith("/element_category/") ||
    path.startsWith("/wp-content/") ||
    path.startsWith("/wp-includes/") ||
    path.startsWith("/wp-json") ||
    path === "/xmlrpc.php" ||
    (path === "/" && url.searchParams.has("p"))
  ) {
    return gone();
  }

  if (path.endsWith(".md")) {
    const slug =
      path
        .replace(/^\//, "")
        .replace(/\.md\/?$/, "")
        .replace(/\/$/, "") || "index";
    url.pathname = `/api/md/${slug}/`;
    url.search = "";
    return NextResponse.rewrite(url);
  }

  const response = NextResponse.next();
  if (path.startsWith("/images/")) response.headers.set("Vary", "Accept");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
