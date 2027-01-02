import { useEffect, useRef, useState } from "react";
import { Pause, Play, Quote } from "lucide-react";
import { useInView, useReducedMotion } from "motion/react";
import ReviewIdentity from "./ReviewIdentity";
import HoverArrow from "../HoverArrow";
import "./Testimonials.css";

import { refreshContent, useGetTestimonialsQuery, type Review } from "../../services/baseApi";

function ReviewSlide({ review }: { review: Review }) {
  return (
    <a className="testimonial-highlight" href={"/testimonials#review-" + review._id}>
      <div className="testimonial-highlight__author">
        <ReviewIdentity review={review} photoClass="testimonial-highlight__photo" />
      </div>
      <div className="testimonial-highlight__review">
        <Quote size={22} aria-hidden="true" />
        <p>{review.content}</p>
        <span className="testimonial-highlight__arrow">Read full review <HoverArrow /></span>
      </div>
    </a>
  );
}

function move(track: HTMLDivElement | null, direction: number) {
  if (!track || !track.clientWidth) return;
  const step = track.clientWidth + parseFloat(getComputedStyle(track).columnGap);
  const count = track.childElementCount;
  const next = (Math.round(track.scrollLeft / step) + direction + count) % count;
  track.scrollTo({ left: next * step });
}

function Testimonials() {
  const { data = [], isLoading, isError } = useGetTestimonialsQuery(undefined, refreshContent);
  const reviews = data.filter(review => review.isPublished);
  const track = useRef<HTMLDivElement>(null);
  const visible = useInView(track, { amount: 0.5 });
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const multiple = reviews.length > 1;

  useEffect(() => {
    const element = track.current;
    if (!element || !multiple || !visible || reduced || paused || hovered || focused) return;
    let timer: number;
    function schedule() {
      window.clearTimeout(timer);
      if (!document.hidden) timer = window.setTimeout(() => move(element, 1), 8000);
    }
    schedule();
    element.addEventListener("scroll", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      element.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [multiple, visible, reduced, paused, hovered, focused]);

  return (
    <section className="testimonials" id="testimonials">
      <div className="testimonials__container">
        <header className="testimonials__header">
          <div className="testimonials__heading-content">
            <span className="testimonials__eyebrow">Testimonials</span>

            <h2 className="testimonials__title">Words That Matter</h2>

            <p className="testimonials__description">
              Every collaboration is an opportunity to create meaningful
              experiences and lasting relationships.
            </p>
          </div>
          <div className="testimonials__actions">
            <a className="testimonials__all" href="/testimonials">View all testimonials <HoverArrow /></a>
            {multiple && (
              <div className="testimonials__controls">
                <button type="button" aria-label="Previous testimonial" onClick={() => move(track.current, -1)}>
                  <HoverArrow direction="left" />
                </button>
                {!reduced && (
                  <button type="button" aria-label={paused ? "Play testimonials" : "Pause testimonials"}
                    onClick={() => setPaused(value => !value)}>
                    {paused ? <Play size={15} /> : <Pause size={15} />}
                  </button>
                )}
                <button type="button" aria-label="Next testimonial" onClick={() => move(track.current, 1)}>
                  <HoverArrow />
                </button>
              </div>
            )}
          </div>
        </header>

        <div className="testimonials__main">
          <div className="testimonials__intro">

            <h3>
              Every great collaboration
              <span> starts with understanding.</span>
            </h3>

            <p>
              We're building relationships through thoughtful design, technology
              and creative execution.
            </p>
          </div>

          <div ref={track} className="testimonials__highlights" role="region" aria-label="Client reviews"
            onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}>
            {reviews.length ? reviews.map(review => <ReviewSlide key={review._id} review={review} />) : (
              <p role="status">{isLoading ? "Loading reviews..." : isError ? "Reviews temporarily unavailable." : "Feedback showcase in progress"}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
