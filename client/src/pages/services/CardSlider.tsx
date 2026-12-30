import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import "./CardSlider.css";

type CardSliderProps = {
  children: ReactNode;
  label: string;
  compact?: boolean;
  className?: string;
};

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

    return () => {
      track.removeEventListener("scroll", updateControls);
      resizeObserver.disconnect();
    };
  }, [updateControls]);

  useEffect(() => {
    updateControls();
  }, [children, updateControls]);

  const move = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;

    const card = track.firstElementChild as HTMLElement | null;
    if (!card) return;

    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const step = card.getBoundingClientRect().width + gap;

    track.scrollBy({ left: direction * step, behavior: "smooth" });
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
      <div className="nxc-card-slider__controls">
        <button
          type="button"
          className="nxc-card-slider__btn"
          onClick={() => move(-1)}
          disabled={!canPrev}
          aria-label={`Previous ${label}`}
        >
          <ArrowLeft size={18} />
        </button>

        <button
          type="button"
          className="nxc-card-slider__btn"
          onClick={() => move(1)}
          disabled={!canNext}
          aria-label={`Next ${label}`}
        >
          <ArrowRight size={18} />
        </button>
      </div>

      <div
        className="nxc-card-slider__track"
        ref={trackRef}
        role="group"
        aria-label={label}
        tabIndex={0}
      >
        {children}
      </div>
    </div>
  );
}
