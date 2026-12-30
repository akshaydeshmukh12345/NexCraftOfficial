import { useState } from "react";
import "./FAQ.css";

const faqItems = [
  {
    question: "What services does NexCraft offer?",
    answer:
      "NexCraft offers Web Development, Social Media & Digital Marketing, Video Editing and Graphic Designing. Each service can be discussed according to your project requirements.",
  },
  {
    question: "Can I choose more than one service?",
    answer:
      "Yes. You can discuss multiple requirements together, allowing different creative and technical disciplines to work towards the same project goals.",
  },
  {
    question: "How does the project process work?",
    answer:
      "We begin by understanding your requirements, then define the project scope and creative direction. The work moves through creation, review and refinement before final delivery.",
  },
  {
    question: "How do I get started with NexCraft?",
    answer:
      "Get in touch and share your idea, requirements and the services you are interested in. We can then discuss the project scope and the next steps.",
  },
  {
    question: "Can project requirements be customized?",
    answer:
      "Yes. Project requirements and deliverables are discussed according to the goals, scope and needs of each project.",
  },
  {
    question: "Do you provide revisions?",
    answer:
      "Revision rounds and feedback expectations can be discussed and agreed as part of the project scope before work begins.",
  },
];

const services = [
  {
    number: "01",
    title: "Web Development",
    link: "/services#web-development",
  },
  {
    number: "02",
    title: "Digital Marketing",
    link: "/services#social-media-marketing",
  },
  {
    number: "03",
    title: "Video Editing",
    link: "/services#video-editing",
  },
  {
    number: "04",
    title: "Graphic Designing",
    link: "/services#graphic-designing",
  },
];

function FAQ() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  const toggleFAQ = (index: number) => {
    setActiveIndex((current) => (current === index ? null : index));
  };

  return (
    <section className="faq" id="faq">
      <div className="faq__container">
        <div className="faq__layout">
          {/* Left Content */}

          <div className="faq__intro">
            <span className="faq__eyebrow">Got Questions?</span>

            <h2 className="faq__title">
              Frequently Asked
              <span> Questions.</span>
            </h2>

            <p className="faq__description">
              Everything you need to know about our services, project process
              and working together.
            </p>

            <div className="faq__contact">
              <span className="faq__contact-icon">?</span>

              <div>
                <h3>Still have questions?</h3>
                <p>Let's discuss your project.</p>
              </div>
            </div>

            <a href="/contact" className="faq__contact-button">
              Let's Talk
              <span>↗</span>
            </a>

            {/* Explore Services */}

            <div className="faq__services">
              <h3>Explore Our Services</h3>

              <p className="faq__services-description">
                Discover what we can create together.
              </p>

              <div className="faq__services-grid">
                {services.map((service) => (
                  <a href={service.link} key={service.number}>
                    <span className="faq__service-number">
                      {service.number}
                    </span>

                    <span className="faq__service-title">{service.title}</span>

                    <span className="faq__service-arrow">↗</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right FAQ Accordion */}

          <div className="faq__list">
            {faqItems.map((item, index) => {
              const isOpen = activeIndex === index;

              return (
                <article
                  className={`faq-item ${isOpen ? "faq-item--active" : ""}`}
                  key={item.question}
                >
                  <button
                    className="faq-item__question"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => toggleFAQ(index)}
                  >
                    <span className="faq-item__number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="faq-item__text">{item.question}</span>

                    <span className="faq-item__icon">{isOpen ? "−" : "+"}</span>
                  </button>

                  <div
                    className="faq-item__answer-wrapper"
                    id={`faq-answer-${index}`}
                    hidden={!isOpen}
                  >
                    <p className="faq-item__answer">{item.answer}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQ;
