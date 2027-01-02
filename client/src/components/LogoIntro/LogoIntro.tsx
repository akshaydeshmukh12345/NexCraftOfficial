import { useLayoutEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./LogoIntro.css";

const INTRO_STORAGE_KEY = "nexcraft_intro_seen";
const REVEAL_START_MS = 1850;
const REVEAL_DURATION_MS = 950;

let playedInDocument = false;

function shouldPlayIntro(initialLoad: boolean): boolean {
  if (playedInDocument || typeof window === "undefined") return false;
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  if (initialLoad && navigation?.type === "back_forward") return false;
  try {
    const replay = initialLoad && navigation?.type === "reload";
    if (!replay && window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1") {
      return false;
    }
  } catch {
    // Ignore storage access errors (e.g. restricted browsing contexts).
  }
  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }
  return true;
}

function markIntroSeen(): void {
  playedInDocument = true;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Ignore storage access errors.
  }
}

export default function LogoIntro() {
  const { pathname, hash, key } = useLocation();
  const [initialKey] = useState(key);
  return pathname === "/" && !hash ? <HomeIntro initialLoad={key === initialKey} /> : null;
}

function HomeIntro({ initialLoad }: { initialLoad: boolean }) {
  const [visible, setVisible] = useState<boolean>(() => shouldPlayIntro(initialLoad));
  const [exiting, setExiting] = useState<boolean>(false);

  useLayoutEffect(() => {
    if (!visible) return;

    // Only an eligible homepage visit consumes the session flag.
    markIntroSeen();

    // Lock background scrolling and restore the exact original value on cleanup.
    const root = document.documentElement;
    const previousGutter = root.style.scrollbarGutter;
    if (window.innerWidth > root.clientWidth) root.style.scrollbarGutter = "stable";
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const revealTimer = window.setTimeout(() => {
      setExiting(true);
    }, REVEAL_START_MS);

    const finishTimer = window.setTimeout(() => {
      setVisible(false);
    }, REVEAL_START_MS + REVEAL_DURATION_MS);

    const reducedMotionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setVisible(false);
      }
    };

    reducedMotionQuery?.addEventListener("change", handleMotionChange);

    return () => {
      document.body.style.overflow = previousOverflow;
      root.style.scrollbarGutter = previousGutter;
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      reducedMotionQuery?.removeEventListener("change", handleMotionChange);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`nx-intro${exiting ? " nx-intro--exit" : ""}`}
      role="presentation"
      aria-hidden="true"
    >
      <div className="nx-intro__content">
        <div className="nx-intro__symbol-wrap">
          <img
            src="/nexcraft.png"
            alt=""
            width={112}
            height={112}
            className="nx-intro__symbol"
            decoding="sync"
            fetchPriority="high"
          />
        </div>

        <div className="nx-intro__wordmark">
          Nex<span className="nx-intro__wordmark-accent">Craft</span>.
        </div>
      </div>
    </div>
  );
}
