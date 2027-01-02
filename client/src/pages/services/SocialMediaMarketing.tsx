import { expertiseByCategory, deliverablesByCategory } from "./serviceTopics";
import ServiceCardLink from "./ServiceCardLink";
import { AudienceCards, DetailIcon } from "../../components/ServiceVisual";
import HoverArrow from "../../components/HoverArrow";
import { useServiceContent, type Service } from "../../services/baseApi";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  Search,
  Layers3,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import OfferingCards from "./OfferingCards";
import CardSlider, { ResponsiveCards } from "./CardSlider";
import "./SocialMediaMarketing.css";

const process = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understand your brand, business objectives, audience and existing digital presence.",
    points: [
      "Brand & audience review",
      "Current digital presence",
      "Business objectives",
      "Channel opportunities",
    ],
    icon: Search,
  },
  {
    number: "02",
    title: "Strategise",
    description:
      "Define the platforms, content direction and campaign approach for your goals.",
    points: [
      "Platform selection",
      "Content pillars & calendar",
      "Campaign approach",
      "Success metrics",
    ],
    icon: Lightbulb,
  },
  {
    number: "03",
    title: "Create",
    description:
      "Develop creative content and execute campaigns with a consistent brand direction.",
    points: [
      "Content production",
      "Campaign execution",
      "Brand-consistent creative",
      "Community engagement",
    ],
    icon: Layers3,
  },
  {
    number: "04",
    title: "Grow",
    description:
      "Review performance, understand insights and refine the strategy over time.",
    points: [
      "Performance tracking",
      "Audience insights",
      "Reporting & review",
      "Strategy refinement",
    ],
    icon: TrendingUp,
  },
];

const toolkit = [
  "Instagram",
  "Facebook",
  "LinkedIn",
  "YouTube",
  "Meta Advertising",
  "Google Ads",
  "SEO",
  "Analytics & Reporting",
];

export default function SocialMediaMarketing({ service }: { service: Service }) {
  const expertise = expertiseByCategory[service.category];
  const deliverables = deliverablesByCategory[service.category];
  const { audience, faqs, isLoading, isError } = useServiceContent(service);
  return (
    <main className="nxc-smm">
      <div className="nxc-smm__container">
        {/* BREADCRUMB */}
        <nav className="nxc-smm__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>{service.title}</span>
        </nav>

        {/* HERO */}
        <section className="nxc-smm__hero">
          <div className="nxc-smm__hero-copy">
            <span className="nxc-smm__eyebrow">
              <Sparkles size={15} />
              {(service.shortTitle || service.title).toUpperCase()}
            </span>

            <h1>Make your brand impossible to ignore.</h1>

            <p>{service.description}</p>

            <div className="nxc-smm__actions">
              <Link to={"/contact?service=" + encodeURIComponent(service.slug) + "#project-enquiry"} className="nxc-smm__button">
                Discuss Your Project
                <HoverArrow size={18} />
              </Link>

              <a href="#smm-intro" className="nxc-smm__link">
                Explore service
                <HoverArrow direction="down" size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-smm__hero-art" aria-hidden="true">
            <div className="service-hero-frame">
              <img className="service-hero-image" src="/images/service-social.webp" alt="" fetchPriority="high" />
              <strong className="service-hero-caption">{service.visualLabel || service.title}</strong>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-smm__intro" id="smm-intro">
          <div className="nxc-smm__section-meta">
            <span>OUR APPROACH</span>
            <span>ATTENTION IS EARNED</span>
          </div>

          <div className="nxc-smm__intro-grid">
            <h2>Make every interaction count.</h2>

            <p>{service.overview || service.description}</p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">WHAT WE DO</span>
            <h2>Marketing solutions for a stronger digital presence.</h2>
          </div>

          <CardSlider label="Social media marketing services">
            <OfferingCards details={service.details} prefix="nxc-smm" />
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">SKILLS & EXPERTISE</span>
            <h2>Strategy, creativity and performance.</h2>
          </div>

          <ResponsiveCards grid="nxc-smm__grid" label="skills and expertise">
            {expertise.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-smm__card" key={item.title}>
                <div className="nxc-smm__card-top">
                  <DetailIcon title={item.title} />
                  <HoverArrow size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-smm__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ServiceCardLink>
            ))}
          </ResponsiveCards>
        </section>

        {/* PROCESS */}
        <section className="nxc-smm__process">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">HOW WE WORK</span>
            <h2>A clear strategy. Consistent execution.</h2>
          </div>

          <ResponsiveCards grid="nxc-smm__process-grid" label="how we work">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-smm__process-card" key={step.number}>
                  <div className="nxc-smm__process-top">
                    <StepIcon size={24} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>

                  <ul className="nxc-smm__points">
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
        <section className="nxc-smm__toolkit">
          <div>
            <span className="nxc-smm__eyebrow">TOOLS & PLATFORMS</span>

            <h2>Where your brand meets its audience.</h2>

            <p>
              We consider the platforms and marketing channels that align with
              your audience, communication style and business objectives.
            </p>
          </div>

          <div className="nxc-smm__toolkit-list">
            {toolkit.map((item) => (
              <div key={item}>
                <strong>{item}</strong>
                <CheckCircle2 size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* PROJECT DELIVERABLES */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">PROJECT DELIVERABLES</span>
            <h2>What your marketing project can include.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-smm__card" key={item.title}>
                <div className="nxc-smm__card-top">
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
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">WHO WE WORK WITH</span>
            <h2>Helping brands find their digital voice.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            <AudienceCards audience={audience} category={service.category} prefix="nxc-smm" />
          </CardSlider>
        </section>

        {/* FAQ */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <ResponsiveCards grid="nxc-smm__process-grid" label="service FAQs">
            {!faqs.length && <p>{isLoading ? "Loading FAQs..." : isError ? "FAQs temporarily unavailable." : "No FAQs available."}</p>}
            {faqs.map((faq) => (
              <article className="nxc-smm__process-card" key={faq._id}>
                <div className="nxc-smm__process-top">
                  <CheckCircle2 size={22} />
                </div>

                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>

                <div className="nxc-smm__tags">
                  {faq.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </ResponsiveCards>
        </section>

        {/* BACK LINK */}
        <div className="nxc-smm__back">
          <Link to="/services">
            <HoverArrow size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
