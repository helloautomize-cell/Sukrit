"use client";

import { useEffect } from "react";
import { leadDoneKey } from "@/components/preview-page";

// Sends the lead events once, on the thank-you page, so a refresh or a direct visit does not count again.
export function ThankYouEvents() {
  useEffect(() => {
    let done: Record<string, string> | null = null;
    try {
      done = JSON.parse(window.sessionStorage.getItem(leadDoneKey) || "null");
      window.sessionStorage.removeItem(leadDoneKey);
    } catch {
      done = null;
    }
    if (!done) return;
    const detail = {
      form_id: done.form_id,
      form_type: done.form_type,
      lead_page: done.page,
      page_path: window.location.pathname,
    };
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: "form_submit", ...detail });
    window.dataLayer.push({ event: "callback_request", ...detail });
    window.dataLayer.push({ event: "generate_lead", ...detail });
  }, []);
  return null;
}
