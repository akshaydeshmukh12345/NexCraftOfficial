import HoverArrow from "../HoverArrow";
import "./Testimonials.css";

import { refreshContent, useGetTestimonialsQuery } from "../../services/baseApi";

function Testimonials() {
  const { data: reviews = [], isLoading, isError } = useGetTestimonialsQuery(undefined, refreshContent);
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
        </header>

        <div className="testimonials__main">
          <div className="testimonials__intro">
            <div className="testimonials__quote-icon">“</div>

            <h3>
              Every great collaboration
              <span> starts with understanding.</span>
            </h3>

            <p>
              We're building relationships through thoughtful design, technology
              and creative execution.
            </p>

            <span className="testimonials__status">
              {reviews.length ? reviews[0].name : isLoading ? "Loading reviews..." : isError ? "Reviews temporarily unavailable." : "Feedback showcase in progress"}
            </span>
          </div>

          <div className="testimonials__highlights">
            {reviews.map((item) => (
              <article className="testimonial-highlight" key={item._id}>

                <div className="testimonial-highlight__content">
                  <h4>{[item.name, item.title, item.company].filter(Boolean).join(" · ")}</h4>
                  <p>{item.content}</p>
                </div>

                <span
                  className="testimonial-highlight__arrow"
                  aria-hidden="true"
                >
                  <HoverArrow />
                </span>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Testimonials;
