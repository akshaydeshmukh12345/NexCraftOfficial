import "./Testimonials.css";

const testimonialHighlights = [
  {
    number: "01",
    title: "Real experiences",
    description:
      "Feedback from people who have experienced working with NexCraft.",
  },
  {
    number: "02",
    title: "Honest perspectives",
    description:
      "Different perspectives that help us understand what we do well.",
  },
  {
    number: "03",
    title: "Continuous growth",
    description:
      "Every collaboration gives us an opportunity to learn and improve.",
  },
];

function Testimonials() {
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
              Feedback showcase in progress
            </span>
          </div>

          <div className="testimonials__highlights">
            {testimonialHighlights.map((item) => (
              <article className="testimonial-highlight" key={item.number}>
                <span className="testimonial-highlight__number">
                  {item.number}
                </span>

                <div className="testimonial-highlight__content">
                  <h4>{item.title}</h4>
                  <p>{item.description}</p>
                </div>

                <span
                  className="testimonial-highlight__arrow"
                  aria-hidden="true"
                >
                  ↗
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
