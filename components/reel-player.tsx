"use client";

import { useEffect } from "react";

const REEL = /instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/;

function pushEvent(event: string, extra: Record<string, unknown> = {}) {
  const w = window as Window & { dataLayer?: Record<string, unknown>[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event, ...extra });
}

/**
 * Plays Instagram reels inside their own tile instead of sending visitors to Instagram.
 * Every reel tile (a.ig-c) keeps its link, so it still works without JavaScript.
 * With JavaScript, a click swaps the tile for Instagram's embed player in the same spot.
 * Only one reel plays at a time; starting another puts the previous tile back.
 * Nothing from Instagram loads until the visitor clicks a reel.
 */
export function ReelPlayer() {
  useEffect(() => {
    let current: { tile: HTMLAnchorElement; player: HTMLElement } | null = null;

    function restore() {
      if (!current) return;
      current.player.replaceWith(current.tile);
      current.tile.focus({ preventScroll: true });
      current = null;
    }

    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as Element | null;
      if (target?.closest?.(".ig-play-x")) {
        e.preventDefault();
        restore();
        return;
      }
      const a = target?.closest?.("a.ig-c");
      if (!(a instanceof HTMLAnchorElement)) return;
      const m = a.href.match(REEL);
      if (!m) return;
      e.preventDefault();
      restore();

      const title = a.querySelector("span")?.textContent?.trim() || "OptraCare on Instagram";
      const player = document.createElement("div");
      player.className = "ig-c ig-play";

      const frame = document.createElement("iframe");
      frame.src = `https://www.instagram.com/reel/${m[1]}/embed/`;
      frame.title = title;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; clipboard-write";
      frame.allowFullscreen = true;
      frame.setAttribute("scrolling", "no");

      const close = document.createElement("button");
      close.type = "button";
      close.className = "ig-play-x";
      close.setAttribute("aria-label", `Close video: ${title}`);
      close.innerHTML =
        '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

      player.append(frame, close);
      a.replaceWith(player);
      current = { tile: a, player };
      pushEvent("reel_play", { reel_id: m[1] });
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && current) restore();
    }

    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
      restore();
    };
  }, []);

  return null;
}
