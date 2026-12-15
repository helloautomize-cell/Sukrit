"use client";

import { useEffect, useState } from "react";
import { useConsent } from "@/lib/consent";

export function CookieBanner() {
  const { consent, initialise, accept, decline, saveCustom, openSettings, closeSettings } =
    useConsent();
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    initialise();
  }, [initialise]);

  useEffect(() => {
    const open = (event: MouseEvent) => {
      const target = (event.target as Element).closest("[data-cookie-settings]");
      if (!target) return;
      event.preventDefault();
      setAnalytics(consent.analytics);
      openSettings();
    };
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, [consent.analytics, openSettings]);

  const visible = consent.status === "unset" || consent.settingsOpen;
  if (!visible) return null;

  return (
    <aside className="cookie" aria-label="Cookie settings">
      <div className="cookie-card" role="dialog" aria-modal="false" aria-labelledby="cookie-title">
        <div className="cookie-copy">
          <span className="eyebrow">Cookies</span>
          <h2 id="cookie-title">Your choice, clearly kept.</h2>
          <p>
            Essential cookies keep the site working. Measurement cookies help us understand which
            pages and ads are useful. They are only set if you accept.
          </p>
        </div>
        {consent.settingsOpen ? (
          <div className="cookie-settings">
            <div className="cookie-row">
              <span>
                <b>Essential</b>
                <small>Required for security, text size and remembering this choice.</small>
              </span>
              <input type="checkbox" checked disabled aria-label="Essential cookies always on" />
            </div>
            <div className="cookie-row">
              <span>
                <b>Measurement</b>
                <small>
                  Google Analytics and Google Ads conversion measurement. Never used to personalise
                  ads.
                </small>
              </span>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(event) => setAnalytics(event.target.checked)}
                aria-label="Allow measurement cookies"
              />
            </div>
            <div className="cookie-actions">
              <button className="btn btn-ghost" type="button" onClick={closeSettings}>
                Back
              </button>
              <button
                className="btn btn-primary"
                type="button"
                onClick={() => saveCustom(analytics)}
              >
                Save choices
              </button>
            </div>
          </div>
        ) : (
          <div className="cookie-actions">
            <button className="btn btn-ghost" type="button" onClick={decline}>
              Decline
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setAnalytics(consent.analytics);
                openSettings();
              }}
            >
              Settings
            </button>
            <button className="btn btn-primary" type="button" onClick={accept}>
              Accept
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
