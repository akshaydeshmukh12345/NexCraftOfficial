import { ResponsiveCards } from "../services/CardSlider";
import "../../components/ServiceVisual.css";
import { ProjectMedia } from "../../components/CardMedia";
import HoverArrow from "../../components/HoverArrow";
import { Link } from "react-router-dom";
import {
  Code2,
  Megaphone,
  Video,
  Palette,
  Search,
  Layers3,
  Rocket,
  BarChart3,
  Users,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import "./ServicesPage.css";

import { refreshContent, refreshServices, servicePath, useGetPortfolioQuery, useGetServicesQuery } from "../../services/baseApi";

const icons = { "web-development": Code2, "digital-marketing": Megaphone, "video-editing": Video, "graphic-design": Palette };


const processSteps = [
  {
    number: "01",
    title: "Discover",
    description: "Understand your goals, audience and project requirements.",
    icon: Search,
  },
  {
    number: "02",
    title: "Plan & Design",
    description: "Create the right strategy, structure and visual direction.",
    icon: Layers3,
  },
  {
    number: "03",
    title: "Develop",
    description: "Design, build, test and refine the complete solution.",
    icon: Code2,
  },
  {
    number: "04",
    title: "Launch",
    description: "Deliver the final work and ensure a smooth launch.",
    icon: Rocket,
  },
];

const outcomes = [
  {
    title: "Growth-Focused Solutions",
    description:
      "Digital experiences designed around meaningful business goals.",
    icon: BarChart3,
  },
  {
    title: "Creative & Skilled Team",
    description:
      "Different skills and perspectives working towards one vision.",
    icon: Users,
  },
  {
    title: "End-to-End Services",
    description: "Creative, technical and marketing services under one roof.",
    icon: Layers3,
  },
  {
    title: "Reliable & On-Time Delivery",
    description:
      "A structured approach with attention to quality and timelines.",
    icon: ShieldCheck,
  },
];

function ServicesPage() {
  const { data: services = [], isLoading, isError } = useGetServicesQuery(undefined, refreshServices);
  const work = useGetPortfolioQuery(undefined, refreshContent);
  const projects = (work.data || []).slice(0, 3);
  return (
    <main className="services-page">
      <div className="services-page-container">
        <section className="services-hero">
          <div className="services-hero-content">
            <span className="services-eyebrow">
              <span className="services-eyebrow-line" />
              OUR SERVICES
            </span>

            <h1>
              Creative & Digital
              <br />
              Services <span>Built for Growth.</span>
            </h1>

            <p className="services-hero-description">
              A complete creative and technology partner for brands that want to
              build, grow and stand out in the digital world.
            </p>

            <div className="services-hero-actions">
              <a href="#all-services" className="services-primary-button">
                Explore Services <HoverArrow size={18} />
              </a>

              <a
                href="/contact#contact-form"
                className="services-secondary-button"
              >
                Start a Project <HoverArrow size={17} />
              </a>
            </div>

            <div className="services-hero-highlights">
              <div>
                <Sparkles size={19} />
                <span>Custom Solutions</span>
              </div>
              <div>
                <Users size={19} />
                <span>Creative Team</span>
              </div>
              <div>
                <ShieldCheck size={19} />
                <span>Quality Delivery</span>
              </div>
            </div>
          </div>

          <div className="services-hero-visual">
            <div className="services-hero-glow" />
            <div className="services-hero-orbit orbit-one" />
            <div className="services-hero-orbit orbit-two" />

            <a href="#all-services" className="services-hero-main-card" aria-label="Explore all services">
              <div className="services-hero-card-top">
                <span className="services-hero-card-dot" />
                <span>NEXCRAFT DIGITAL STUDIO</span>
              </div>

              <div className="services-hero-screen">
                <div className="services-screen-brand">NC.</div>
                <span>DESIGN · DEVELOP · GROW</span>
                <h2>
                  Digital
                  <br />
                  Experiences.
                </h2>
                <div className="services-screen-line" />
                <div className="services-screen-bottom">
                  <span>Creative solutions for modern brands</span>
                  <HoverArrow size={20} />
                </div>
              </div>

              <div className="services-hero-card-footer">
                <span>Ideas into impact.</span>
              </div>
            </a>

            <div className="services-floating-icon floating-code">
              <Code2 size={24} />
            </div>
            <div className="services-floating-icon floating-megaphone">
              <Megaphone size={23} />
            </div>
            <div className="services-floating-icon floating-video">
              <Video size={23} />
            </div>
            <div className="services-floating-icon floating-design">
              <Palette size={23} />
            </div>
          </div>
        </section>

        <section className="services-overview" id="all-services">
          <div className="services-section-heading">
            <div>
              <span className="services-eyebrow">
                <span className="services-eyebrow-line" />
                WHAT WE OFFER
              </span>
              <h2>
                Our Core <span>Services</span>
              </h2>
            </div>

            <p>
              From building powerful websites to creating compelling brand
              content, we offer end-to-end digital solutions under one roof.
            </p>
          </div>

          <ResponsiveCards grid="services-grid" label="service categories">
            {!services.length && <p>{isLoading ? "Loading services..." : isError ? "Services temporarily unavailable." : "No services available."}</p>}
            {services.map((service) => {
              const Icon = icons[service.category];

              return (
                <a
                  href={servicePath(service)}
                  aria-label={service.title}
                  className="services-card"
                  key={service._id}
                  id={service.slug}
                >
                  <div className="services-card-top">
                    <img
                      className="service-category-art"
                      src={`/images/core-${service.category}.png`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="services-card-icon">
                      <Icon size={25} strokeWidth={1.8} />
                    </div>
                  </div>

                  <span className="services-card-category">
                    {service.shortTitle || service.category.replaceAll("-", " ").toUpperCase()}
                  </span>

                  <h3>{service.title}</h3>

                  <p className="services-card-description">
                    {service.description}
                  </p>

                  <div className="services-card-divider" />

                  <span className="services-offerings-label">
                    WHAT WE CAN DO
                  </span>

                  <ul className="services-card-offerings">
                    {service.details.map((line) => line.split(" | ")[0]).map((offering) => (
                      <li key={offering}>
                        <CheckCircle2 size={14} />
                        <span>{offering}</span>
                      </li>
                    ))}
                  </ul>

                  <span className="services-card-link">
                    Explore Service <HoverArrow size={17} />
                  </span>
                </a>
              );
            })}
          </ResponsiveCards>
        </section>

        <section className="services-work-section">
          <div className="services-work-heading">
            <div>
              <span className="services-eyebrow">
                <span className="services-eyebrow-line" />
                FEATURED WORK
              </span>
              <h2>
                Real Projects.
                <br />
                <span>Real Impact.</span>
              </h2>
              <p>
                A glimpse of our work across different industries, ideas and
                business goals.
              </p>
            </div>

            <Link to="/portfolio" className="services-work-button">
              View All Projects <HoverArrow size={18} />
            </Link>
          </div>

          <ResponsiveCards grid="services-project-grid" label="projects">
            {!projects.length && <p>{work.isLoading ? "Loading projects..." : work.isError ? "Projects temporarily unavailable." : "No projects published yet."}</p>}
            {projects.map((project) => {
              return (
                <a
                  href={`/portfolio/${encodeURIComponent(project.slug)}`}
                  className="services-project-card"
                  key={project.slug}
                >
                  <div className="services-project-visual">
                    <div className="services-project-window">
                      <ProjectMedia project={project} />
                    </div>
                  </div>

                  <div className="services-project-info">
                    <div>
                      <h3>{project.title}</h3>
                      {project.tagline && <p>{project.tagline}</p>}
                      <span>{project.category}</span>
                    </div>
                    <HoverArrow size={20} />
                  </div>
                </a>
              );
            })}
          </ResponsiveCards>
        </section>

        <section className="services-process-section">
          <div className="services-process-heading">
            <span className="services-eyebrow">
              <span className="services-eyebrow-line" />
              OUR PROCESS
            </span>

            <h2>
              A Simple and <span>Transparent Process.</span>
            </h2>

            <p>
              A collaborative workflow that keeps you involved at every step,
              from the first idea to the final launch.
            </p>
          </div>

          <ResponsiveCards grid="services-process-grid" label="how we work">
            {processSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="services-process-card" key={step.number}>
                  <div className="services-process-card-top">
                    <div className="services-process-icon">
                      <Icon size={25} />
                    </div>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </ResponsiveCards>
        </section>

        <section className="services-outcomes-section">
          <div className="services-outcomes-heading">
            <span className="services-eyebrow">
              <span className="services-eyebrow-line" />
              THE OUTCOME
            </span>

            <h2>
              Why Brands
              <br />
              Choose <span>NexCraft.</span>
            </h2>

            <p>
              We focus on creating thoughtful solutions that bring meaningful
              value to your brand and business.
            </p>
          </div>

          <ResponsiveCards grid="services-outcomes-grid" label="outcomes">
            {outcomes.map((outcome) => {
              const Icon = outcome.icon;

              return (
                <article className="services-outcome-item" key={outcome.title}>
                  <div className="services-outcome-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{outcome.title}</h3>
                  <p>{outcome.description}</p>
                </article>
              );
            })}
          </ResponsiveCards>
        </section>
      </div>
    </main>
  );
}

export default ServicesPage;
