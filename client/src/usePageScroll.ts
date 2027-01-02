import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

type Position = { top: number; tracks: Record<string, number>; focus?: string };
const storageKey = "nexcraft:scroll";
const tracks = ".nxc-card-slider__track, .testimonials__highlights, .our-approach__process";
const positions = new Map<string, Position>();

// Plain links reload the document. Give each initial entry its own key before
// BrowserRouter mounts, so two visits to the same URL can restore independently.
history.scrollRestoration = "manual";
if (!history.state?.key) {
  history.replaceState({ ...history.state, key: Math.random().toString(36).slice(2) }, "");
}
try {
  for (const [key, position] of JSON.parse(sessionStorage.getItem(storageKey) || "[]")) {
    positions.set(key, position);
  }
} catch { /* In-memory history still works when storage is unavailable. */ }

function trackKey(element: Element) {
  return element.getAttribute("aria-label") || element.className;
}

export default function usePageScroll() {
  const location = useLocation();
  const navigation = useNavigationType();

  useLayoutEffect(() => {
    const key = location.key;
    const saved = navigation === "POP" ? positions.get(key) : undefined;
    const anchor = location.hash.slice(1);
    const position: Position = { top: window.scrollY, tracks: {} };

    function remember() {
      position.top = window.scrollY;
    }

    function capture(event?: Event) {
      remember();
      document.querySelectorAll(tracks).forEach(track => {
        position.tracks[trackKey(track)] = track.scrollLeft;
      });
      if (event?.target instanceof Element) {
        position.focus = event.target.closest("a")?.getAttribute("href") ?? undefined;
      }
    }

    function persist() {
      capture();
      positions.set(key, position);
      try {
        sessionStorage.setItem(storageKey, JSON.stringify([...positions].slice(-80)));
      } catch { /* Storage is optional. */ }
    }

    // API content and lazy routes can initially be shorter than the saved offset.
    // Retry on layout changes only, and yield immediately to the user's input.
    let focused = false;
    function restore() {
      if (saved) {
        window.scrollTo({ top: saved.top, behavior: "instant" });
        document.querySelectorAll(tracks).forEach(track => {
          const left = saved.tracks[trackKey(track)];
          if (left != null) track.scrollTo({ left, behavior: "instant" });
        });
        if (saved.focus && !focused) {
          const link = Array.from(document.links).find(link =>
            link.getAttribute("href") === saved.focus && link.matches(".principle-card, .service-topic-link"));
          if (link) {
            link.focus({ preventScroll: true });
            focused = true;
          }
        }
      } else if (anchor) {
        const target = document.getElementById(anchor);
        if (!target) return;
        target.scrollIntoView({ block: anchor.startsWith("review-") ? "center" : "start", behavior: "instant" });
        if (!focused && target.hasAttribute("tabindex")) {
          target.focus({ preventScroll: true });
          focused = true;
        }
      }
      remember();
    }

    const observer = new ResizeObserver(restore);
    const input = ["wheel", "touchstart", "pointerdown", "keydown"];
    function stop() {
      observer.disconnect();
      input.forEach(type => window.removeEventListener(type, stop, true));
    }

    if (saved || anchor) {
      restore();
      observer.observe(document.body);
      input.forEach(type => window.addEventListener(type, stop, { capture: true, passive: true }));
    } else if (!location.state?.keepScroll) {
      window.scrollTo({ top: 0, behavior: "instant" });
      remember();
    }

    const timeout = window.setTimeout(stop, 6000);
    window.addEventListener("scroll", remember, { passive: true });
    document.addEventListener("click", capture, true);
    window.addEventListener("pagehide", persist);
    return () => {
      if (window.history.state?.key !== key) positions.set(key, position);
      stop();
      window.clearTimeout(timeout);
      window.removeEventListener("scroll", remember);
      document.removeEventListener("click", capture, true);
      window.removeEventListener("pagehide", persist);
    };
  }, [location, navigation]);
}
