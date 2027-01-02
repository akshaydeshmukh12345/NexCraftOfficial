import HoverArrow from "../../components/HoverArrow";
import { Children, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import "./CardSlider.css";

type CardSliderProps = {
  children: ReactNode;
  label: string;
  compact?: boolean;
  className?: string;
};

const smallScreen = window.matchMedia("(max-width: 1024px)");
function subscribeToWidth(notify: () => void) {
  smallScreen.addEventListener("change", notify);
  return () => smallScreen.removeEventListener("change", notify);
}

type ResponsiveCardsProps = Pick<CardSliderProps, "children" | "label"> & {
  grid: string;
  as?: "div" | "section";
};

export function ResponsiveCards({ grid, label, children, as: Grid = "div" }: ResponsiveCardsProps) {
  const slide = useSyncExternalStore(subscribeToWidth, () => smallScreen.matches);
  if (!slide || Children.toArray(children).length < 2) {
    return <Grid className={grid}>{children}</Grid>;
  }
  return <CardSlider label={label} className={grid + " nxc-card-slider--responsive"}>{children}</CardSlider>;
}

export default function CardSlider({
  children,
  label,
  compact = false,
  className = "",
}: CardSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateControls = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll = track.scrollWidth - track.clientWidth;
    setCanPrev(track.scrollLeft > 2);
    setCanNext(track.scrollLeft < maxScroll - 2);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    updateControls();
    track.addEventListener("scroll", updateControls, { passive: true });

    const resizeObserver = new ResizeObserver(updateControls);
    resizeObserver.observe(track);
    Array.from(track.children).forEach(child => resizeObserver.observe(child));

    return () => {
      track.removeEventListener("scroll", updateControls);
      resizeObserver.disconnect();
    };
  }, [children, updateControls]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const card = track.firstElementChild as HTMLElement | null;
    if (!card) return;

    const next = card.nextElementSibling as HTMLElement | null;
    if (!next) return;
    const step = next.offsetLeft - card.offsetLeft;

    track.scrollBy({ left: direction * step, behavior: "auto" });
  };

  const sliderClassName = [
    "nxc-card-slider",
    compact ? "nxc-card-slider--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={sliderClassName}>
      <div className="nxc-card-slider__controls" hidden={!canPrev && !canNext}>
        <button
          type="button"
          className="nxc-card-slider__btn"
          onClick={() => move(-1)}
          disabled={!canPrev}
          aria-label={`Previous ${label}`}
        >
          <HoverArrow direction="left" size={18} />
        </button>

        <button
          type="button"
          className="nxc-card-slider__btn"
          onClick={() => move(1)}
          disabled={!canNext}
          aria-label={`Next ${label}`}
        >
          <HoverArrow size={18} />
        </button>
      </div>

      <div
        className="nxc-card-slider__track"
        ref={trackRef}
        role="group"
        aria-label={label}
        tabIndex={canPrev || canNext ? 0 : -1}
      >
        {children}
      </div>
    </div>
  );
}
