import { expertiseByCategory, deliverablesByCategory } from "./serviceTopics";
import ServiceCardLink from "./ServiceCardLink";
import { AudienceCards, DetailIcon } from "../../components/ServiceVisual";
import HoverArrow from "../../components/HoverArrow";
import { useServiceContent, type Service } from "../../services/baseApi";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  Braces,
  Rocket,
  Search,
  Palette,
} from "lucide-react";
import OfferingCards from "./OfferingCards";
import CardSlider, { ResponsiveCards } from "./CardSlider";
import "./WebDevelopment.css";

const process = [
  {
    number: "01",
    title: "Discover",
    description:
      "Understand your business, audience, objectives and project requirements.",
    points: [
      "Business goals & scope",
      "Audience & competitors",
      "Content & feature needs",
      "Success criteria",
    ],
    icon: Search,
  },
  {
    number: "02",
    title: "Design",
    description:
      "Plan the interface, user journey and visual direction of your website.",
    points: [
      "Sitemap & user flows",
      "Wireframes & layout",
      "Visual direction",
      "Responsive structure",
    ],
    icon: Palette,
  },
  {
    number: "03",
    title: "Develop",
    description:
      "Build the experience with responsive layouts and required functionality.",
    points: [
      "Frontend development",
      "Backend & API setup",
      "Database integration",
      "Responsive build",
    ],
    icon: Braces,
  },
  {
    number: "04",
    title: "Launch",
    description:
      "Test the experience, refine the details and prepare it for release.",
    points: [
      "Cross-device testing",
      "Performance checks",
      "Content & QA review",
      "Deployment & handover",
    ],
    icon: Rocket,
  },
];

const toolkit = [
  "React",
  "JavaScript",
  "Node.js",
  "Express",
  "MongoDB",
  "REST APIs",
  "Responsive UI",
  "Performance Optimisation",
];

export default function WebDevelopment({ service }: { service: Service }) {
  const expertise = expertiseByCategory[service.category];
  const deliverables = deliverablesByCategory[service.category];
  const { audience, faqs, isLoading, isError } = useServiceContent(service);
  return (
    <main className="nxc-web">
      <div className="nxc-web__container">
        <nav className="nxc-web__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>{service.title}</span>
        </nav>

        {/* HERO */}
        <section className="nxc-web__hero">
          <div className="nxc-web__hero-copy">
            <span className="nxc-web__eyebrow">
              <Sparkles size={15} />
              {(service.shortTitle || service.title).toUpperCase()}
            </span>

            <h1>We build digital experiences that move businesses forward.</h1>

            <p>{service.description}</p>

            <div className="nxc-web__actions">
              <Link to={"/contact?service=" + encodeURIComponent(service.slug) + "#project-enquiry"} className="nxc-web__button">
                Discuss Your Project
                <HoverArrow size={18} />
              </Link>

              <a href="#web-intro" className="nxc-web__link">
                Explore service
                <HoverArrow direction="down" size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-web__hero-art" aria-hidden="true">
            <div className="service-hero-frame">
              <img className="service-hero-image" src="/images/service-web.webp" alt="" fetchPriority="high" />
              <strong className="service-hero-caption">{service.visualLabel || service.title}</strong>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-web__intro" id="web-intro">
          <div className="nxc-web__section-meta">
            <span>OUR APPROACH</span>
            <span>CRAFTED FOR YOUR GOALS</span>
          </div>

          <div className="nxc-web__intro-grid">
            <h2>A better way to experience your brand.</h2>

            <p>{service.overview || service.description}</p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-web__offerings" id="web-offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">WHAT WE DO</span>
            <h2>Digital solutions built around your business.</h2>
          </div>

          <CardSlider label="Web development services">
            <OfferingCards details={service.details} prefix="nxc-web" />
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">SKILLS & EXPERTISE</span>
            <h2>Explore the skills behind our work.</h2>
          </div>

          <ResponsiveCards grid="nxc-web__grid" label="skills and expertise">
            {expertise.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-web__card" key={item.title}>
                <div className="nxc-web__card-top">
                  <DetailIcon title={item.title} />
                  <HoverArrow size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-web__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ServiceCardLink>
            ))}
          </ResponsiveCards>
        </section>

        {/* PROCESS */}
        <section className="nxc-web__process">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">HOW WE WORK</span>
            <h2>A thoughtful process from idea to launch.</h2>
          </div>

          <ResponsiveCards grid="nxc-web__process-grid" label="how we work">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-web__process-card" key={step.number}>
                  <div className="nxc-web__process-top">
                    <StepIcon size={24} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>

                  <ul className="nxc-web__points">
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
        <section className="nxc-web__toolkit">
          <div>
            <span className="nxc-web__eyebrow">TOOLS & PLATFORMS</span>

            <h2>Technology that supports your ideas.</h2>

            <p>
              We bring together relevant technologies, platforms and development
              capabilities to support the requirements of each project.
            </p>
          </div>

          <div className="nxc-web__toolkit-list">
            {toolkit.map((item) => (
              <div key={item}>
                <strong>{item}</strong>
                <CheckCircle2 size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* PROJECT DELIVERABLES */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">PROJECT DELIVERABLES</span>
            <h2>What you can expect from the project.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-web__card" key={item.title}>
                <div className="nxc-web__card-top">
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
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">WHO WE WORK WITH</span>
            <h2>Made for businesses with goals to achieve.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            <AudienceCards audience={audience} category={service.category} prefix="nxc-web" />
          </CardSlider>
        </section>

        {/* FAQ */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <ResponsiveCards grid="nxc-web__process-grid" label="service FAQs">
            {!faqs.length && <p>{isLoading ? "Loading FAQs..." : isError ? "FAQs temporarily unavailable." : "No FAQs available."}</p>}
            {faqs.map((faq) => (
              <article className="nxc-web__process-card" key={faq._id}>
                <div className="nxc-web__process-top">
                  <CheckCircle2 size={22} />
                </div>

                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>

                <div className="nxc-web__tags">
                  {faq.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </ResponsiveCards>
        </section>

        {/* BACK LINK */}
        <div className="nxc-web__back">
          <Link to="/services">
            <HoverArrow size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
