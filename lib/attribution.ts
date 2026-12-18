// Ad click details kept from the visit's landing page, so a lead sent later still carries them.
export const attributionKey = "optracare-attribution";
const maxAgeMs = 90 * 24 * 60 * 60 * 1000;

export const attributionParams = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "gclid",
  "gbraid",
  "wbraid",
  "fbclid",
] as const;

export type Attribution = Partial<Record<(typeof attributionParams)[number], string>> & {
  landingPage?: string;
  referrer?: string;
  savedAt?: number;
};

export function readAttribution(): Attribution {
  try {
    const saved = JSON.parse(window.localStorage.getItem(attributionKey) || "{}") as Attribution;
    if (saved.savedAt && Date.now() - saved.savedAt > maxAgeMs) return {};
    return saved;
  } catch {
    return {};
  }
}

function externalReferrer() {
  try {
    const ref = document.referrer;
    if (!ref) return "";
    return new URL(ref).host === window.location.host ? "" : ref;
  } catch {
    return "";
  }
}

// A visit from an ad (or any tagged link) replaces what was saved; a plain visit only fills a blank.
export function captureAttribution() {
  try {
    const params = new URLSearchParams(window.location.search);
    const tagged = attributionParams.some((key) => params.get(key));
    const saved = readAttribution();
    if (!tagged && saved.landingPage) return;
    const next: Attribution = {
      landingPage: window.location.href.slice(0, 1500),
      referrer: externalReferrer().slice(0, 500),
      savedAt: Date.now(),
    };
    for (const key of attributionParams) {
      const value = params.get(key);
      if (value) next[key] = value.slice(0, 300);
    }
    window.localStorage.setItem(attributionKey, JSON.stringify(next));
  } catch {
    // Storage can be blocked (private mode); leads still send without it.
  }
}
