import { ResponsiveCards } from "../../pages/services/CardSlider";
import { Link } from "react-router-dom";
import { principles } from "../../pages/principles";
import HoverArrow from "../HoverArrow";
import "./OurPrinciples.css";

function OurPrinciples() {
  return (
    <section className="our-principles" id="principles">
      <div className="our-principles__container">
        <div className="our-principles__header">
          <div className="our-principles__heading-content">
            <span className="our-principles__eyebrow">What Defines Us</span>

            <h2 className="our-principles__title">Our Principles</h2>

            <p className="our-principles__description">
              The values behind our thinking, creativity and the way we work.
            </p>
          </div>
        </div>

        <ResponsiveCards grid="our-principles__grid" label="our principles">
          {principles.map((principle, index) => (
            <Link
              className="principle-card"
              key={principle.path}
              to={principle.path}
              aria-label={principle.title}
              style={{ "--card-index": index } as React.CSSProperties}
            >
              <div className="principle-card__top">
                <div className="principle-card__icon">
                  <principle.icon size={24} aria-hidden="true" strokeWidth={1.7} />
                </div>
              </div>

              <div className="principle-card__content">
                <h3 className="principle-card__title">{principle.title}</h3>

                <p className="principle-card__description">
                  {principle.description}
                </p>
              </div>

              <span className="principle-card__arrow" aria-hidden="true">
                <HoverArrow />
              </span>
            </Link>
          ))}
        </ResponsiveCards>
      </div>
    </section>
  );
}

export default OurPrinciples;
