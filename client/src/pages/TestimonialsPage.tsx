import ReviewIdentity from "../components/Testimonials/ReviewIdentity";
import { useEffect, useState } from "react";
import { Check, Link2, MessagesSquare, PanelsTopLeft, Quote, Users } from "lucide-react";
import { refreshContent, useGetTestimonialsQuery, type Review } from "../services/baseApi";
import "./TestimonialsPage.css";

const approach = [
  { icon: MessagesSquare, title: "Listen first", body: "We start by asking what your customers need and where your team feels stuck. Those conversations shape a brief we can both refer to." },
  { icon: Users, title: "Review together", body: "We share early concepts and working previews. You can try the experience, question a decision and help shape the direction while changes are still easy to make." },
  { icon: PanelsTopLeft, title: "Follow through", body: "We test the agreed journeys, walk your team through the finished work and discuss what to watch after launch. Your feedback helps us decide what to improve next." },
];

function ReviewCard({ review, featured = false }: { review: Review; featured?: boolean }) {
  const id = "review-" + review._id;
  const [copied, setCopied] = useState(false);
  const [manualLink, setManualLink] = useState("");

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    const link = new URL("/testimonials#" + id, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setManualLink("");
      setCopied(true);
    } catch {
      setManualLink(link);
    }
  }

  return (
    <figure id={id} tabIndex={-1}
      className={"client-review" + (featured ? " client-review--featured" : "")}>
      <figcaption className="about-card client-review__profile">
        <ReviewIdentity review={review} photoClass="client-review__portrait" />
      </figcaption>
      <div className="about-card client-review__body">
        <div className="client-review__label">
          <Quote size={20} aria-hidden="true" />
          {featured && <span>Featured testimonial</span>}
          {review.project?.category && <span>{review.project.category}</span>}
          <button type="button" className="client-review__copy" onClick={copyLink}
            aria-label={"Copy review link for " + review.name} title="Copy review link">
            {copied ? <Check size={16} aria-hidden="true" /> : <Link2 size={16} aria-hidden="true" />}
            <span role="status">{copied ? "Copied!" : ""}</span>
          </button>
        </div>
        {manualLink && (
          <label className="client-review__manual">
            Copy this review link
            <input readOnly value={manualLink} onFocus={event => event.currentTarget.select()} />
          </label>
        )}
        <blockquote>{review.content}</blockquote>
      </div>
    </figure>
  );
}

export default function TestimonialsPage() {
  const { currentData, isLoading, isError, refetch } = useGetTestimonialsQuery(undefined, refreshContent);
  const [featured, ...others] = (currentData ?? []).filter(review => review.isPublished);

  return (
    <article className="about-page client-reviews">
      <header className="about-card about-hero client-reviews__hero">
        <div className="about-hero__content">
          <span className="about-eyebrow">CLIENT EXPERIENCES</span>
          <h1>What Our <span>Clients Say.</span></h1>
          <p>Every project starts with a conversation. We bring our clients into the creative process, from the first sketch to the final release, so the digital experiences we build reflect their goals and the people they serve.</p>
        </div>
        <Quote className="client-reviews__quote" strokeWidth={1.2} aria-hidden="true" />
      </header>
      <section aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">All Testimonials</h2>
        {isLoading ? <p className="about-card" role="status">Loading client feedback...</p>
          : isError ? <div className="about-card" role="alert">Client feedback is temporarily unavailable.
            <button className="about-primary-button" onClick={refetch}>Try again</button></div>
          : featured ? (
            <div className="client-reviews__grid">
              <ReviewCard review={featured} featured />
              {others.map(review => <ReviewCard key={review._id} review={review} />)}
            </div>
          ) : <p className="about-card" role="status">No testimonials are published yet. We share feedback here with our clients' permission.</p>}
      </section>
      <section aria-labelledby="reviews-approach">
        <h2 id="reviews-approach">Our Approach</h2>
        <div className="client-reviews__steps">
          {approach.map(({ icon: Icon, title, body }) => (
            <div key={title} className="about-card">
              <span className="about-icon-box"><Icon size={22} aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}
