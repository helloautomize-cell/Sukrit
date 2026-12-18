"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";

const storageKey = "optracare-utm-source";

function sourceFromParams(params: URLSearchParams) {
  const source = params.get("utm_source");
  const medium = params.get("utm_medium");
  const campaign = params.get("utm_campaign");
  if (!source && !medium && !campaign) return null;
  return [source, medium, campaign].filter(Boolean).join(" / ");
}

export function UtmTracker() {
  useEffect(() => {
    captureAttribution();
    const params = new URLSearchParams(window.location.search);
    const incoming = sourceFromParams(params);
    if (incoming) {
      sessionStorage.setItem(storageKey, incoming);
      sessionStorage.setItem(
        "optracare-utm",
        JSON.stringify({
          source: params.get("utm_source") || "",
          medium: params.get("utm_medium") || "",
          campaign: params.get("utm_campaign") || "",
        }),
      );
    }

    const onClick = (event: MouseEvent) => {
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLAnchorElement>('a[href*="wa.me"]')
          : null;
      const source = sessionStorage.getItem(storageKey);
      if (!target || !source) return;
      try {
        const url = new URL(target.href);
        const text =
          url.searchParams.get("text") || "Hello OptraCare, I would like to book a visit.";
        if (!text.includes("Source:")) url.searchParams.set("text", `${text}\nSource: ${source}`);
        target.href = url.toString();
      } catch {
        // Leave the original WhatsApp link unchanged if URL parsing fails.
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
