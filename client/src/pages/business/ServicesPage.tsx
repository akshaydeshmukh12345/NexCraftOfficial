import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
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
  HeartPulse,
  TrendingUp,
} from "lucide-react";
import "./ServicesPage.css";

const services = [
  {
    number: "01",
    category: "DEVELOPMENT",
    title: "Web Development",
    description:
      "We create modern, responsive and scalable websites and web applications designed to deliver performance, usability and business growth.",
    icon: Code2,
    path: "/services#web-development",
    offerings: [
      "Business Websites",
      "Web Applications",
      "E-commerce Websites",
      "Landing Pages",
      "Custom Dashboards",
      "UI/UX Implementation",
      "API & CMS Integration",
      "Website Maintenance",
    ],
  },
  {
    number: "02",
    category: "DIGITAL MARKETING",
    title: "Social Media & Digital Marketing",
    description:
      "Grow your brand through strategic digital marketing, creative campaigns and data-driven solutions that improve visibility and engagement.",
    icon: Megaphone,
    path: "/services#social-media-marketing",
    offerings: [
      "Social Media Management",
      "Search Engine Optimization",
      "Local SEO",
      "Meta Advertising",
      "Google Advertising",
      "Content Strategy",
      "Creative Campaigns",
      "Analytics & Reporting",
    ],
  },
  {
    number: "03",
    category: "POST PRODUCTION",
    title: "Video Editing",
    description:
      "Transform raw footage into engaging visual content with professional editing, motion graphics and storytelling for brands and creators.",
    icon: Video,
    path: "/services#video-editing",
    offerings: [
      "Social Media Reels",
      "YouTube Video Editing",
      "Cinematic Editing",
      "Promotional Videos",
      "Motion Graphics",
      "Audio Editing",
      "Color Grading",
      "Subtitles & Captions",
    ],
  },
  {
    number: "04",
    category: "CREATIVE DESIGN",
    title: "Graphic Designing",
    description:
      "Build a memorable brand identity through thoughtful visual design, consistent branding and creative assets for digital and print.",
    icon: Palette,
    path: "/services#graphic-designing",
    offerings: [
      "Logo Design",
      "Brand Identity Design",
      "Brand Guidelines",
      "Social Media Creatives",
      "Marketing Collateral",
      "Print Design",
      "Advertising Creatives",
      "Presentations & Typography",
    ],
  },
];

const projects = [
  {
    name: "CareConnect",
    type: "Healthcare Platform",
    category: "Web Development · UI/UX",
    icon: HeartPulse,
    className: "careconnect",
    description:
      "A digital healthcare experience focused on accessible and connected care.",
  },
  {
    name: "Shree Labha",
    type: "Mutual Fund Dashboard",
    category: "Web Development · Data UI",
    icon: TrendingUp,
    className: "shree-labha",
    description:
      "A structured financial dashboard experience for investment insights.",
  },
  {
    name: "Green Candle",
    type: "Investment Platform",
    category: "UI/UX · Frontend Development",
    icon: BarChart3,
    className: "green-candle",
    description:
      "A clean digital platform built around financial information and usability.",
  },
];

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
                Explore Services <ArrowUpRight size={18} />
              </a>

              <a
                href="/contact#contact-form"
                className="services-secondary-button"
              >
                Start a Project <ArrowRight size={17} />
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

            <div className="services-hero-main-card">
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
                  <ArrowUpRight size={20} />
                </div>
              </div>

              <div className="services-hero-card-footer">
                <span>Ideas into impact.</span>
                <span>01 — 04</span>
              </div>
            </div>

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

          <div className="services-grid">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  className="services-card"
                  key={service.number}
                  id={service.path.split("#")[1]}
                >
                  <div className="services-card-top">
                    <div className="services-card-icon">
                      <Icon size={25} strokeWidth={1.8} />
                    </div>
                    <span className="services-card-number">
                      {service.number}
                    </span>
                  </div>

                  <span className="services-card-category">
                    {service.category}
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
                    {service.offerings.map((offering) => (
                      <li key={offering}>
                        <CheckCircle2 size={14} />
                        <span>{offering}</span>
                      </li>
                    ))}
                  </ul>

                  <a href={service.path} className="services-card-link">
                    Explore Service <ArrowUpRight size={17} />
                  </a>
                </article>
              );
            })}
          </div>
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
              View All Projects <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="services-project-grid">
            {projects.map((project, index) => {
              const Icon = project.icon;

              return (
                <article
                  className={`services-project-card ${project.className}`}
                  key={project.name}
                >
                  <div className="services-project-visual">
                    <div className="services-project-window">
                      <div className="services-project-window-bar">
                        <span />
                        <span />
                        <span />
                      </div>

                      <div className="services-project-window-content">
                        <div className="services-project-symbol">
                          <Icon size={index === 0 ? 35 : 32} />
                        </div>
                        <span className="services-project-brand">
                          {project.name}
                        </span>
                        <div className="services-project-visual-lines">
                          <span />
                          <span />
                          <span />
                        </div>
                      </div>
                    </div>

                    <span className="services-project-index">0{index + 1}</span>
                  </div>

                  <div className="services-project-info">
                    <div>
                      <h3>{project.type}</h3>
                      <span>{project.category}</span>
                    </div>
                    <ArrowUpRight size={20} />
                  </div>
                </article>
              );
            })}
          </div>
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

          <div className="services-process-grid">
            {processSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="services-process-card" key={step.number}>
                  <div className="services-process-card-top">
                    <div className="services-process-icon">
                      <Icon size={25} />
                    </div>
                    <span>{step.number}</span>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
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

          <div className="services-outcomes-grid">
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
          </div>
        </section>
      </div>
    </main>
  );
}

export default ServicesPage;
