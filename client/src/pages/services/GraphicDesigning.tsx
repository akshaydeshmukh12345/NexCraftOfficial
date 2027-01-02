import { expertiseByCategory, deliverablesByCategory } from "./serviceTopics";
import ServiceCardLink from "./ServiceCardLink";
import { AudienceCards, DetailIcon } from "../../components/ServiceVisual";
import HoverArrow from "../../components/HoverArrow";
import { useServiceContent, type Service } from "../../services/baseApi";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  Lightbulb,
  Search,
  PencilRuler,
  Eye,
} from "lucide-react";
import OfferingCards from "./OfferingCards";
import CardSlider, { ResponsiveCards } from "./CardSlider";
import "./GraphicDesigning.css";

const process = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understand your brand, objectives, audience and design requirements.",
    points: [
      "Brand & business review",
      "Audience & competitors",
      "Design requirements",
      "Project scope",
    ],
    icon: Search,
  },
  {
    number: "02",
    title: "Concept",
    description:
      "Explore creative directions and establish the visual concept for the project.",
    points: [
      "Moodboards & references",
      "Visual direction",
      "Concept exploration",
      "Creative alignment",
    ],
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Design",
    description:
      "Develop the selected concept into structured and consistent visual designs.",
    points: [
      "Brand identity elements",
      "Layouts & typography",
      "Marketing collateral",
      "Visual consistency",
    ],
    icon: PencilRuler,
  },
  {
    number: "04",
    title: "Deliver",
    description:
      "Prepare and organise the final design assets according to project requirements.",
    points: [
      "Final artwork files",
      "Export formats",
      "Brand guidelines",
      "Organised handover",
    ],
    icon: Eye,
  },
];

const toolkit = [
  "Logo & Brand Identity",
  "Typography Systems",
  "Social Media Creatives",
  "Marketing Materials",
  "Print & Editorial Design",
  "Digital Campaign Graphics",
  "Visual Guidelines",
  "Creative Direction",
];

export default function GraphicDesigning({ service }: { service: Service }) {
  const expertise = expertiseByCategory[service.category];
  const deliverables = deliverablesByCategory[service.category];
  const { audience, faqs, isLoading, isError } = useServiceContent(service);
  return (
    <main className="nxc-graphic">
      <div className="nxc-graphic__container">
        {/* BREADCRUMB */}
        <nav className="nxc-graphic__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>{service.title}</span>
        </nav>

        {/* HERO */}
        <section className="nxc-graphic__hero">
          <div className="nxc-graphic__hero-copy">
            <span className="nxc-graphic__eyebrow">
              <Sparkles size={15} />
              {(service.shortTitle || service.title).toUpperCase()}
            </span>

            <h1>Design with purpose. Make it visible.</h1>

            <p>{service.description}</p>

            <div className="nxc-graphic__actions">
              <Link to={"/contact?service=" + encodeURIComponent(service.slug) + "#project-enquiry"} className="nxc-graphic__button">
                Discuss Your Project
                <HoverArrow size={18} />
              </Link>

              <a href="#graphic-intro" className="nxc-graphic__link">
                Explore service
                <HoverArrow direction="down" size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-graphic__hero-art" aria-hidden="true">
            <div className="service-hero-frame">
              <img className="service-hero-image" src="/images/service-graphic.webp" alt="" fetchPriority="high" />
              <strong className="service-hero-caption">{service.visualLabel || service.title}</strong>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-graphic__intro" id="graphic-intro">
          <div className="nxc-graphic__section-meta">
            <span>OUR APPROACH</span>
            <span>DESIGN THAT COMMUNICATES</span>
          </div>

          <div className="nxc-graphic__intro-grid">
            <h2>Good design is felt, not just seen.</h2>

            <p>{service.overview || service.description}</p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">WHAT WE DO</span>
            <h2>Creative solutions for meaningful communication.</h2>
          </div>

          <CardSlider label="Graphic design services">
            <OfferingCards details={service.details} prefix="nxc-graphic" />
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              SKILLS & EXPERTISE
            </span>
            <h2>Creative thinking meets visual precision.</h2>
          </div>

          <ResponsiveCards grid="nxc-graphic__grid" label="skills and expertise">
            {expertise.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-graphic__card" key={item.title}>
                <div className="nxc-graphic__card-top">
                  <DetailIcon title={item.title} />
                  <HoverArrow size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-graphic__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ServiceCardLink>
            ))}
          </ResponsiveCards>
        </section>

        {/* PROCESS */}
        <section className="nxc-graphic__process">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">HOW WE WORK</span>
            <h2>From an idea to a visual identity.</h2>
          </div>

          <ResponsiveCards grid="nxc-graphic__process-grid" label="how we work">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article
                  className="nxc-graphic__process-card"
                  key={step.number}
                >
                  <div className="nxc-graphic__process-top">
                    <StepIcon size={24} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>

                  <ul className="nxc-graphic__points">
                    {step.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </ResponsiveCards>
        </section>

        {/* TOOLS AND PLATFORMS */}
        <section className="nxc-graphic__toolkit">
          <div>
            <span className="nxc-graphic__eyebrow">
              DESIGN CAPABILITIES
            </span>

            <h2>Visual elements that shape your brand.</h2>

            <p>
              From brand identity to digital campaign graphics, every design
              element contributes to the way your brand communicates.
            </p>
          </div>

          <div className="nxc-graphic__toolkit-list">
            {toolkit.map((item) => (
              <div key={item}>
                <strong>{item}</strong>
                <CheckCircle2 size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* PROJECT DELIVERABLES */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              PROJECT DELIVERABLES
            </span>
            <h2>Design assets for your brand.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-graphic__card" key={item.title}>
                <div className="nxc-graphic__card-top">
                  <DetailIcon title={item.title} />
                  <HoverArrow size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </ServiceCardLink>
            ))}
          </CardSlider>
        </section>

        {/* WHO WE WORK WITH */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">WHO WE WORK WITH</span>
            <h2>Designing for brands at every stage.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            <AudienceCards audience={audience} category={service.category} prefix="nxc-graphic" />
          </CardSlider>
        </section>

        {/* FAQ */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <ResponsiveCards grid="nxc-graphic__process-grid" label="service FAQs">
            {!faqs.length && <p>{isLoading ? "Loading FAQs..." : isError ? "FAQs temporarily unavailable." : "No FAQs available."}</p>}
            {faqs.map((faq) => (
              <article className="nxc-graphic__process-card" key={faq._id}>
                <div className="nxc-graphic__process-top">
                  <CheckCircle2 size={22} />
                </div>

                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>

                <div className="nxc-graphic__tags">
                  {faq.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </ResponsiveCards>
        </section>

        {/* BACK LINK */}
        <div className="nxc-graphic__back">
          <Link to="/services">
            <HoverArrow size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
