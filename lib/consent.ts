"use client";

import { useSyncExternalStore } from "react";

export type ConsentState = {
  status: "unset" | "accepted" | "declined" | "custom";
  analytics: boolean;
  settingsOpen: boolean;
};

const initialConsent: ConsentState = { status: "unset", analytics: false, settingsOpen: false };
const serverConsent: ConsentState = initialConsent;
let consentState: ConsentState = initialConsent;
let initialised = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function persist(state: ConsentState) {
  const value = JSON.stringify({ status: state.status, analytics: state.analytics });
  window.localStorage.setItem("optracare-consent", value);
  document.cookie = `optracare_consent=${encodeURIComponent(value)}; Max-Age=31536000; Path=/; SameSite=Lax`;
}

function setConsent(next: ConsentState, save = true) {
  consentState = next;
  if (save) persist(next);
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return consentState;
}

function getServerSnapshot() {
  return serverConsent;
}

export function useConsent() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function initialise() {
    if (initialised || typeof window === "undefined") return;
    initialised = true;
    try {
      const raw = window.localStorage.getItem("optracare-consent");
      if (!raw) return;
      const saved = JSON.parse(raw) as Partial<ConsentState>;
      if (saved.status && saved.status !== "unset") {
        consentState = {
          status: saved.status,
          analytics: Boolean(saved.analytics),
          settingsOpen: false,
        };
        emit();
      }
    } catch {
      // Invalid or unavailable storage leaves the banner in its default state.
    }
  }

  return {
    consent: state,
    initialise,
    accept: () => setConsent({ status: "accepted", analytics: true, settingsOpen: false }),
    decline: () => setConsent({ status: "declined", analytics: false, settingsOpen: false }),
    saveCustom: (analytics: boolean) =>
      setConsent({ status: "custom", analytics, settingsOpen: false }),
    openSettings: () => setConsent({ ...consentState, settingsOpen: true }, false),
    closeSettings: () => setConsent({ ...consentState, settingsOpen: false }, false),
  };
}
