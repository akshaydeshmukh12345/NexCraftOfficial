import { ResponsiveCards } from "../../pages/services/CardSlider";
import HoverArrow from "../HoverArrow";
import { useState } from "react";
import "./FAQ.css";

import { refreshContent, servicePath, useGetFaqsQuery, useGetServicesQuery } from "../../services/baseApi";

function FAQ() {
  const { data: faqItems = [], isError, isLoading } = useGetFaqsQuery(undefined, refreshContent);
  const { data: services = [] } = useGetServicesQuery(undefined, refreshContent);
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
              <span><HoverArrow /></span>
            </a>

            {/* Explore Services */}

            <div className="faq__services">
              <h3>Explore Our Services</h3>

              <p className="faq__services-description">
                Discover what we can create together.
              </p>

              <ResponsiveCards grid="faq__services-grid" label="explore services">
                {services.map((service) => (
                  <a href={servicePath(service)} key={service._id}>

                    <span className="faq__service-title">{service.title}</span>

                    <span className="faq__service-arrow"><HoverArrow /></span>
                  </a>
                ))}
              </ResponsiveCards>
            </div>
          </div>

          {/* Right FAQ Accordion */}

          <div className="faq__list">
            {!faqItems.length && <p>{isLoading ? "Loading FAQs..." : isError ? "FAQs temporarily unavailable." : "No FAQs available."}</p>}
            {faqItems.map((item, index) => {
              const isOpen = activeIndex === index;

              return (
                <article
                  className={`faq-item ${isOpen ? "faq-item--active" : ""}`}
                  key={item._id}
                >
                  <button
                    className="faq-item__question"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${index}`}
                    onClick={() => toggleFAQ(index)}
                  >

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
