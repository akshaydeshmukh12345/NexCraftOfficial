import { ResponsiveCards } from "../../pages/services/CardSlider";
import {
  Search,
  ListChecks,
  Sparkles,
  Pencil,
  PackageCheck,
} from "lucide-react";

import SkillsShowcase from "./SkillsShowcase/SkillsShowcase";

import "./OurApproach.css";

const processSteps = [
  {
    number: "01",
    icon: Search,
    title: "Discover",
    description: "Understand the client's goals and requirements.",
  },
  {
    number: "02",
    icon: ListChecks,
    title: "Plan",
    description: "Define the project scope and creative direction.",
  },
  {
    number: "03",
    icon: Sparkles,
    title: "Create",
    description: "Design, develop and produce the agreed deliverables.",
  },
  {
    number: "04",
    icon: Pencil,
    title: "Refine",
    description: "Review feedback and make agreed revisions.",
  },
  {
    number: "05",
    icon: PackageCheck,
    title: "Deliver",
    description: "Complete and hand over the approved work.",
  },
];

const approachPoints = [
  {
    number: "01",
    label: "TOGETHER",
    title: "Disciplines collaborate.",
    description:
      "Design, technology and strategy can inform one another instead of working in isolation.",
  },
  {
    number: "02",
    label: "WITH INTENT",
    title: "Purpose guides choices.",
    description:
      "We look for a clear reason behind the creative and technical decisions in a project.",
  },
  {
    number: "03",
    label: "IN THE OPEN",
    title: "Scope is discussed.",
    description:
      "Requirements and deliverables are clarified together before work is agreed.",
  },
];

function OurApproach() {
  return (
    <section className="our-approach" id="approach">
      <div className="our-approach__container">
        <header className="our-approach__header">
          <span className="our-approach__eyebrow">Our Approach</span>

          <h2 className="our-approach__title">A Simple, Proven Process</h2>

          <p className="our-approach__description">
            A shared understanding of the goal helps keep creative work focused.
          </p>
        </header>

        <div className="our-approach__process">
          {processSteps.map((step) => (
            <article className="approach-step" key={step.number}>
              <div className="approach-step__icon">
                <step.icon size={23} aria-hidden="true" strokeWidth={1.7} />
              </div>

              <h3 className="approach-step__title">{step.title}</h3>

              <p className="approach-step__description">{step.description}</p>
            </article>
          ))}
        </div>

        {/* Original image container - now contains the 4-scene showcase */}
        <div className="our-approach__why">
          <div className="our-approach__image">
            <SkillsShowcase />
          </div>

          <div className="our-approach__why-content">
            <div className="our-approach__why-header">
              <span className="our-approach__why-eyebrow">OUR PHILOSOPHY</span>

              <h3>Why NexCraft?</h3>

              <p>Different skills, connected by purpose.</p>
            </div>

            <ResponsiveCards grid="our-approach__points" label="our philosophy">
              {approachPoints.map((point) => (
                <article className="approach-point" key={point.number}>
                  <div className="approach-point__content">
                    <span className="approach-point__label">{point.label}</span>

                    <h4>{point.title}</h4>

                    <p>{point.description}</p>
                  </div>
                </article>
              ))}
            </ResponsiveCards>
          </div>
        </div>

        <p className="our-approach__note">
          Revision rounds, dates and handover details are agreed as part of each
          project scope.
        </p>
      </div>
    </section>
  );
}

export default OurApproach;
