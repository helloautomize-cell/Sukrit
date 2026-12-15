"use client";

import { useEffect } from "react";
import { useConsent } from "@/lib/consent";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

const gaId = process.env.NEXT_PUBLIC_GA4_ID || "";

function emit(event: string, extra: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...extra });
}

function placement(element: Element) {
  if (element.closest("header")) return "header";
  if (element.closest("footer")) return "footer";
  if (element.closest(".mbar-fixed")) return "mobile_action_bar";
  if (element.closest("#callback")) return "callback";
  if (element.closest("#book")) return "booking";
  return element.closest("section")?.id || "content";
}

export function Analytics() {
  const { consent } = useConsent();

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      ((...args: unknown[]) => {
        window.dataLayer?.push(args as unknown as Record<string, unknown>);
      });
    window.gtag("consent", "update", {
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: consent.analytics ? "granted" : "denied",
      ad_user_data: consent.analytics ? "granted" : "denied",
      ad_personalization: "denied",
    });
    if (!consent.analytics || !gaId || document.getElementById("ga4-script")) return;
    const script = document.createElement("script");
    script.id = "ga4-script";
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    script.onload = () => {
      window.gtag?.("js", new Date());
      window.gtag?.("config", gaId, { anonymize_ip: true });
    };
    document.head.appendChild(script);
  }, [consent.analytics]);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a,button") : null;
      if (!target) return;
      const href = target instanceof HTMLAnchorElement ? target.href : "";
      if (href.startsWith("tel:")) emit("call_click", { placement: placement(target) });
      else if (href.includes("wa.me")) emit("whatsapp_click", { placement: placement(target) });
      else if (href.includes("maps.app.goo.gl") || href.includes("google.com/maps"))
        emit("directions_click", { placement: placement(target) });
      else if (href.includes("#book") || href.includes("#callback") || href.includes("#enquire"))
        emit("book_click", { placement: placement(target) });
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  return null;
}

export function pushMapLoad() {
  emit("map_load");
}
