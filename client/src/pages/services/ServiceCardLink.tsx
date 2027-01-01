import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigationType } from "react-router-dom";
import { topicSlug } from "./serviceTopics";

// The category unmounts when a detail opens. Restore the originating slider
// and focus on Back, including when a title appears in multiple sections.
let origin: { key: string; index: number; top: number; left: number } | undefined;

export default function ServiceCardLink({ title, className, children }: {
  title: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { key } = useLocation();
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    const card = ref.current;
    if (!card || navigation !== "POP" || origin?.key !== key) return;
    if (document.querySelectorAll(".service-topic-link")[origin.index] !== card) return;
    card.parentElement?.scrollTo({ left: origin.left, behavior: "instant" });
    window.scrollTo({ top: origin.top, behavior: "instant" });
    card.focus({ preventScroll: true });
  }, [key, navigation]);

  return (
    <Link ref={ref} className={className + " service-topic-link"} to={topicSlug(title)}
      aria-label={title}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const card = event.currentTarget;
        origin = {
          key, index: Array.from(document.querySelectorAll(".service-topic-link")).indexOf(card),
          top: window.scrollY, left: card.parentElement?.scrollLeft ?? 0,
        };
      }}
    >
      {children}
    </Link>
  );
}
