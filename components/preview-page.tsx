"use client";

import { useEffect } from "react";
import { pushMapLoad } from "@/components/analytics";
import { readAttribution } from "@/lib/attribution";
import { site } from "@/lib/site";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

const concernBySlug: Record<string, string> = {
  "back-pain": "Back pain",
  "neck-pain": "Neck pain",
  sciatica: "Sciatica or slipped disc",
  "slipped-disc": "Sciatica or slipped disc",
  "frozen-shoulder": "Shoulder",
  "shoulder-injuries": "Shoulder",
  "acl-knee-injuries": "Knee or ACL",
  "knee-pain": "Knee or ACL",
  "ankle-sprain": "Ankle or foot",
  "running-injuries": "Sports or gym injury",
  "gym-injuries": "Sports or gym injury",
  "post-surgery-rehab": "After surgery",
  "sports-physiotherapy": "Sports or gym injury",
  "strength-and-conditioning": "Sports or gym injury",
  "custom-insoles": "Ankle or foot",
  "repetitive-strain-injury": "Something else",
};

function digits(value: string) {
  const all = value.replace(/\D/g, "");
  if (all.length === 12 && all.startsWith("91")) return all.slice(2);
  if (all.length === 11 && all.startsWith("0")) return all.slice(1);
  return all;
}

function validPhone(value: string) {
  return /^[6-9]\d{9}$/.test(digits(value));
}

function pushEvent(event: string, extra: Record<string, unknown> = {}) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, page_path: window.location.pathname, ...extra });
}

function storedUtm() {
  try {
    return JSON.parse(window.sessionStorage.getItem("optracare-utm") || "{}") as Record<
      string,
      string
    >;
  } catch {
    return {};
  }
}

function fillHidden(form: HTMLFormElement) {
  const utm = storedUtm();
  const values: Record<string, string> = {
    page: document.title,
    utmSource: utm.source || "",
    utmMedium: utm.medium || "",
    utmCampaign: utm.campaign || "",
  };
  for (const [name, value] of Object.entries(values)) {
    const input = form.elements.namedItem(name);
    if (input instanceof HTMLInputElement) input.value = value;
  }
  return values;
}

function sourceLine(values: Record<string, string>) {
  const parts = [values.utmSource, values.utmMedium, values.utmCampaign].filter(Boolean);
  return parts.length ? `\nSource: ${parts.join(" / ")}` : "";
}

function openWhatsApp(url: string) {
  if (window.matchMedia("(pointer: coarse)").matches) {
    window.location.href = url;
    return true;
  }
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    window.location.href = url;
    return false;
  }
  return true;
}

function waUrl(message: string) {
  return `https://wa.me/${site.contact.whatsappDigits}?text=${encodeURIComponent(message)}`;
}

function showSuccess(form: HTMLFormElement, panel: HTMLElement | null, url: string) {
  form.hidden = true;
  if (!panel) return;
  panel.hidden = false;
  panel.setAttribute("tabindex", "-1");
  panel.setAttribute("aria-live", "polite");
  const again = panel.querySelector<HTMLAnchorElement>("[data-wa-again]");
  if (again) again.href = url;
  panel.scrollIntoView({
    block: "nearest",
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
  panel.focus({ preventScroll: true });
}

function wireEdit(button: HTMLElement | null, form: HTMLFormElement, panel: HTMLElement | null) {
  button?.addEventListener("click", () => {
    if (panel) panel.hidden = true;
    form.hidden = false;
    form.querySelector<HTMLElement>("input,select")?.focus();
  });
}

export type LeadMode = "whatsapp" | "sheet";

export const leadDoneKey = "optracare-lead-done";

async function sendLead(form: HTMLFormElement, formType: string) {
  const data = new FormData(form);
  const attribution = readAttribution();
  const body = {
    name: String(data.get("n") || "").trim(),
    phone: String(data.get("p") || ""),
    concern: String(data.get("c") || ""),
    time: String(data.get("t") || ""),
    consent: data.get("consent") === "on" ? "on" : "",
    company: String(data.get("company") || ""),
    form: form.id === "qf-f" ? "Top enquiry form" : "Call-back form",
    page: window.location.pathname.replace(/^\/lp\/([^/]+)\/?$/, "lp-$1"),
    pageTitle: document.title,
    pagePath: window.location.pathname,
    ...attribution,
    landingPage: attribution.landingPage || window.location.href,
    savedAt: undefined,
  };
  const response = await fetch("/api/leads/submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(String(response.status));
  try {
    window.sessionStorage.setItem(
      leadDoneKey,
      JSON.stringify({
        form_id: form.id,
        form_type: formType,
        page: body.page,
      }),
    );
  } catch {
    // The thank-you page still shows; only the analytics event is skipped.
  }
  // Full page load so the thank-you page view is a clean conversion.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/lp/thank-you/");
}

function setupCallbackForm(
  slug: string,
  prefix = "ld",
  formType = "callback_whatsapp",
  leadMode: LeadMode = "whatsapp",
) {
  const form = document.getElementById(`${prefix}-f`) as HTMLFormElement | null;
  if (!form || form.dataset.enhanced) return;
  form.dataset.enhanced = "true";
  const wanted = concernBySlug[slug];
  const concern = form.elements.namedItem("c") as HTMLSelectElement | null;
  if (wanted && concern) {
    const option = [...concern.options].find(
      (item) => item.text === wanted || item.text.toLowerCase().includes(wanted.toLowerCase()),
    );
    if (option) concern.value = option.text;
  }
  fillHidden(form);
  const error = document.getElementById(`${prefix}-err`);
  const ok = document.getElementById(`${prefix}-ok`);
  wireEdit(ok?.querySelector("[data-ld-edit]") || null, form, ok);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = fillHidden(form);
    const data = new FormData(form);
    const name = String(data.get("n") || "").trim();
    const phone = String(data.get("p") || "");
    const consent = data.get("consent") === "on";
    const honey = String(data.get("company") || "");
    const valid = name.length >= 2 && validPhone(phone) && consent;
    if (error) error.hidden = valid;
    if (error?.dataset.text) error.textContent = error.dataset.text;
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (!valid) {
      for (const [selector, bad] of [
        ['[name="n"]', name.length < 2],
        ['[name="p"]', !validPhone(phone)],
        ['[name="consent"]', !consent],
      ] as const) {
        if (bad) form.querySelector(selector)?.setAttribute("aria-invalid", "true");
      }
      form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    if (leadMode === "sheet") {
      const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
      const label = button?.querySelector("span");
      const original = label?.textContent || "";
      if (button?.disabled) return;
      if (button) button.disabled = true;
      if (label) label.textContent = "Sending...";
      sendLead(form, formType).catch(() => {
        if (button) button.disabled = false;
        if (label) label.textContent = original;
        if (error) {
          error.dataset.text = error.dataset.text || error.textContent || "";
          error.textContent = `Sorry, that did not go through. Please try again or call ${site.contact.phoneDisplay}.`;
          error.hidden = false;
        }
      });
      return;
    }
    const message =
      [
        "Hello OptraCare, please call me back.",
        `Name: ${name}`,
        `Mobile: +91 ${digits(phone)}`,
        `Concern: ${String(data.get("c") || "")}`,
        `Best time: ${String(data.get("t") || "")}`,
        `Page: ${values.page}`,
      ].join("\n") + `${sourceLine(values)}\nSent from optracare.com`;
    const url = waUrl(message);
    if (!honey) openWhatsApp(url);
    pushEvent("form_submit", { form_id: form.id, form_type: formType });
    pushEvent("callback_request", { form_type: formType });
    pushEvent("generate_lead", { form_type: formType });
    showSuccess(form, ok, url);
  });
}

function dateState(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { valid: false };
  const picked = new Date(`${value}T00:00:00`);
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const diff = Math.round((picked.getTime() - start.getTime()) / 86_400_000);
  return { valid: diff >= 0 && diff <= 60 };
}

function setupAppointmentForm() {
  const form = document.getElementById("appt-f") as HTMLFormElement | null;
  if (!form || form.dataset.enhanced) return;
  form.dataset.enhanced = "true";
  const date = form.elements.namedItem("date") as HTMLInputElement | null;
  if (date) {
    const now = new Date();
    const iso = (day: Date) =>
      `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    const max = new Date(now);
    max.setDate(max.getDate() + 60);
    date.min = iso(now);
    date.max = iso(max);
  }
  fillHidden(form);
  const error = document.getElementById("appt-err");
  const ok = document.getElementById("appt-ok");
  wireEdit(ok?.querySelector("[data-appt-edit]") || null, form, ok);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = fillHidden(form);
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "");
    const age = Number(data.get("age") || -1);
    const guardian = String(data.get("guardian") || "").trim();
    const reason = String(data.get("reason") || "").trim();
    const picked = String(data.get("date") || "");
    const day = dateState(picked);
    const consent = data.get("consent") === "on";
    const honey = String(data.get("company") || "");
    const adultValid = age >= 18 || (data.get("under18") === "on" && guardian.length >= 2);
    const valid =
      name.length >= 2 &&
      validPhone(phone) &&
      age >= 0 &&
      age <= 110 &&
      reason.length >= 2 &&
      day.valid &&
      consent &&
      adultValid;
    if (error) {
      error.hidden = valid;
      error.textContent = "Please check the highlighted details and try again.";
    }
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (!valid) {
      for (const [selector, bad] of [
        ['[name="name"]', name.length < 2],
        ['[name="phone"]', !validPhone(phone)],
        ['[name="age"]', !(age >= 0 && age <= 110)],
        ['[name="reason"]', reason.length < 2],
        ['[name="date"]', !day.valid],
        ['[name="guardian"]', age < 18 && guardian.length < 2],
        ['[name="consent"]', !consent],
      ] as const) {
        if (bad) form.querySelector(selector)?.setAttribute("aria-invalid", "true");
      }
      form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    const message =
      [
        "Hello OptraCare, I would like to book an appointment.",
        `Name: ${name}`,
        `Mobile: +91 ${digits(phone)}`,
        `Age: ${age} ${String(data.get("ageUnit") || "years")}`,
        age < 18 ? `Guardian: ${guardian}` : "",
        `Reason: ${reason}`,
        `Preferred date: ${picked}`,
        `Time of day: ${String(data.get("timeOfDay") || "")}`,
        String(data.get("city") || "").trim()
          ? `City: ${String(data.get("city") || "").trim()}`
          : "",
        `Page: ${values.page}`,
      ]
        .filter(Boolean)
        .join("\n") + `${sourceLine(values)}\nSent from optracare.com`;
    const url = waUrl(message);
    if (!honey) openWhatsApp(url);
    pushEvent("form_submit", { form_id: form.id, form_type: "appointment_whatsapp" });
    pushEvent("appointment_request", { form_type: "appointment_whatsapp" });
    pushEvent("callback_request", { form_type: "appointment_whatsapp" });
    pushEvent("generate_lead", { form_type: "appointment_whatsapp" });
    showSuccess(form, ok, url);
  });
}

function setupLazyMap() {
  document.querySelectorAll<HTMLElement>(".map").forEach((map) => {
    if (map.dataset.mapEnhanced) return;
    map.dataset.mapEnhanced = "true";
    const load = () => {
      if (map.dataset.loaded) return;
      map.dataset.loaded = "true";
      const iframe = document.createElement("iframe");
      iframe.title = "Google Map to OptraCare Ortho Sports Clinic, Koramangala";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.allowFullscreen = true;
      iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(`${site.name} ${site.address.full}`)}&output=embed`;
      iframe.addEventListener("load", () => pushMapLoad(), { once: true });
      map.removeAttribute("role");
      map.removeAttribute("tabindex");
      map.textContent = "";
      map.appendChild(iframe);
      const link = document.createElement("a");
      link.className = "map-directions";
      link.href = site.maps.googleBusinessUrl;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "Get directions";
      map.appendChild(link);
    };
    map.tabIndex = map.tabIndex < 0 ? 0 : map.tabIndex;
    map.addEventListener("click", load);
    map.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        load();
      }
    });
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            load();
          }
        },
        { rootMargin: "500px 0px" },
      );
      observer.observe(map);
    } else load();
  });
}

export function PreviewRuntime({
  script,
  slug,
  leadMode = "whatsapp",
}: {
  script: string;
  slug: string;
  leadMode?: LeadMode;
}) {
  useEffect(() => {
    const cleanups: Array<() => void> = [];
    if (script) {
      let started = false;
      const startPreview = () => {
        if (started) return;
        started = true;
        const intervals: number[] = [];
        const timeouts: number[] = [];
        const winListeners: Array<[string, EventListenerOrEventListenerObject, unknown]> = [];
        const docListeners: Array<[string, EventListenerOrEventListenerObject, unknown]> = [];
        const realSetInterval = window.setInterval.bind(window);
        const realSetTimeout = window.setTimeout.bind(window);
        const realWinAdd = window.addEventListener.bind(window);
        const realDocAdd = document.addEventListener.bind(document);
        window.setInterval = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
          const id = realSetInterval(handler, timeout, ...args);
          intervals.push(id);
          return id;
        }) as typeof window.setInterval;
        window.setTimeout = ((handler: TimerHandler, timeout?: number, ...args: unknown[]) => {
          const id = realSetTimeout(handler, timeout, ...args);
          timeouts.push(id);
          return id;
        }) as typeof window.setTimeout;
        window.addEventListener = ((
          type: string,
          listener: EventListenerOrEventListenerObject,
          options?: unknown,
        ) => {
          winListeners.push([type, listener, options]);
          realWinAdd(type, listener, options as AddEventListenerOptions);
        }) as typeof window.addEventListener;
        document.addEventListener = ((
          type: string,
          listener: EventListenerOrEventListenerObject,
          options?: unknown,
        ) => {
          docListeners.push([type, listener, options]);
          realDocAdd(type, listener, options as AddEventListenerOptions);
        }) as typeof document.addEventListener;
        try {
          new Function(script)();
        } catch (error) {
          console.error("Preview interaction failed", error);
        } finally {
          window.setInterval = realSetInterval;
          window.setTimeout = realSetTimeout;
          window.addEventListener = realWinAdd;
          document.addEventListener = realDocAdd;
        }
        cleanups.push(() => {
          intervals.forEach((id) => window.clearInterval(id));
          timeouts.forEach((id) => window.clearTimeout(id));
          winListeners.forEach(([type, listener, options]) =>
            window.removeEventListener(type, listener, options as EventListenerOptions),
          );
          docListeners.forEach(([type, listener, options]) =>
            document.removeEventListener(type, listener, options as EventListenerOptions),
          );
        });
      };
      window.addEventListener("scroll", startPreview, { once: true, passive: true });
      window.addEventListener("pointerdown", startPreview, { once: true, passive: true });
      window.addEventListener("keydown", startPreview, { once: true });
      const boot = globalThis.setTimeout(startPreview, 8000);
      cleanups.push(() => {
        window.removeEventListener("scroll", startPreview);
        window.removeEventListener("pointerdown", startPreview);
        window.removeEventListener("keydown", startPreview);
        globalThis.clearTimeout(boot);
      });
    }
    if (leadMode === "sheet") {
      setupCallbackForm(slug, "ld", "callback_form", "sheet");
      setupCallbackForm(slug, "qf", "enquiry_top_form", "sheet");
    } else {
      setupCallbackForm(slug);
      setupCallbackForm(slug, "qf", "enquiry_top_whatsapp");
    }
    setupAppointmentForm();
    setupLazyMap();
    return () => cleanups.forEach((run) => run());
  }, [script, slug, leadMode]);

  return null;
}
