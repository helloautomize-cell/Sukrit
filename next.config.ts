import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  // The trailing-slash redirect is done in proxy.ts so that webhook POSTs to /webhooks are not redirected.
  skipTrailingSlashRedirect: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  async headers() {
    return [
      // Share images and Markdown copies are for link previews and AI tools,
      // not search results: keep them out of Google's index.
      ...[
        "/opengraph-image",
        "/:path*/opengraph-image",
        "/twitter-image",
        "/:path*/twitter-image",
        "/og/:path*",
        "/:path(.*\\.md)",
      ].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
      // Deployment URLs on vercel.app are copies of the site: keep them out of search.
      {
        source: "/:path*",
        has: [{ type: "host", value: "(?<sub>.*)\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/images/team-sukrit-lead:rest(.*)",
        destination: "/images/dr-sukrit-debnath-physiotherapist-bengaluru:rest",
        permanent: true,
      },
      {
        source: "/3d-printed-custom-made-insoles/",
        destination: "/custom-insoles/",
        permanent: true,
      },
      { source: "/about-us/", destination: "/team/", permanent: true },
      { source: "/our-team/", destination: "/team/", permanent: true },
      { source: "/wpm-team/", destination: "/team/", permanent: true },
      { source: "/wpm-team/:path*", destination: "/team/", permanent: true },
      { source: "/blog/", destination: "/patient-guide/", permanent: true },
      { source: "/category/news/", destination: "/patient-guide/", permanent: true },
      { source: "/author/optracare/", destination: "/patient-guide/", permanent: true },
      { source: "/contact-us/", destination: "/visit/", permanent: true },
      { source: "/request-an-appointment/", destination: "/visit/#book", permanent: true },
      { source: "/dry-needling-therapy/", destination: "/dry-needling/", permanent: true },
      {
        source: "/home-physiotherapy-service/",
        destination: "/home-physiotherapy/",
        permanent: true,
      },
      {
        source: "/orthopedic-physiotherapy-rehabilitation/",
        destination: "/spine-and-joint-care/",
        permanent: true,
      },
      {
        source: "/post-surgical-physiotherapy/",
        destination: "/post-surgery-rehab/",
        permanent: true,
      },
      { source: "/post-surgery/", destination: "/post-surgery-rehab/", permanent: true },
      {
        source: "/radial-shock-wave-therapy/",
        destination: "/shockwave-therapy/",
        permanent: true,
      },
      {
        source: "/repetitive-stress-injuries-or-rsi/",
        destination: "/repetitive-strain-injury/",
        permanent: true,
      },
      {
        source: "/sports-injury-physiotherapy/",
        destination: "/sports-physiotherapy/",
        permanent: true,
      },
      { source: "/spine-landing-page/", destination: "/spine-and-joint-care/", permanent: true },
      {
        source: "/spine-landing-page-call/",
        destination: "/spine-and-joint-care/",
        permanent: true,
      },
      { source: "/acl/", destination: "/acl-knee-injuries/", permanent: true },
      { source: "/thank-you/", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
