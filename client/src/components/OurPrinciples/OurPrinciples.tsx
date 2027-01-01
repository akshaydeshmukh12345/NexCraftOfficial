import { Users, Target, TrendingUp } from "lucide-react";
import HoverArrow from "../HoverArrow";
import "./OurPrinciples.css";

const principles = [
  {
    number: "01",
    title: "Different Minds",
    description:
      "We believe different perspectives bring fresh ideas, creative thinking and better possibilities to every challenge.",
    icon: Users,
  },
  {
    number: "02",
    title: "One Vision",
    description:
      "We bring creativity, strategy and technology together with one shared vision of building meaningful experiences.",
    icon: Target,
  },
  {
    number: "03",
    title: "Make an Impact",
    description:
      "We focus on purposeful work that creates value, solves real problems and makes a lasting difference.",
    icon: TrendingUp,
  },
];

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

          <span className="our-principles__count">03 PRINCIPLES</span>
        </div>

        <div className="our-principles__grid">
          {principles.map((principle, index) => (
            <article
              className="principle-card"
              key={principle.number}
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OurPrinciples;
