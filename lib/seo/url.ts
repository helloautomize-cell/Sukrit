import { site } from "@/lib/site";

export const SITE_URL = `https://${site.domain}`;

export function absoluteUrl(path = "/") {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageId(path: string, fragment: string) {
  return `${absoluteUrl(path)}#${fragment}`;
}
