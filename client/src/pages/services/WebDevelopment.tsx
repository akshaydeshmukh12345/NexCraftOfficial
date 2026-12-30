import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  Code2,
  Globe2,
  ShoppingCart,
  MonitorSmartphone,
  Braces,
  Rocket,
  Search,
  Palette,
} from "lucide-react";
import CardSlider from "./CardSlider";
import "./WebDevelopment.css";

const services = [
  {
    number: "01",
    title: "Business Websites",
    description:
      "Professional websites designed to establish your brand, communicate your value and build trust with your audience.",
    tags: ["Business Presence", "Responsive Design", "Brand Experience"],
    icon: Globe2,
    featured: true,
  },
  {
    number: "02",
    title: "Web Applications",
    description:
      "Interactive web applications built around your business workflows, users and operational requirements.",
    tags: ["Custom Features", "User Experience", "Scalable"],
    icon: Code2,
  },
  {
    number: "03",
    title: "E-commerce Stores",
    description:
      "Online shopping experiences with intuitive product discovery, streamlined purchasing and responsive interfaces.",
    tags: ["Product Catalogue", "Shopping Experience", "Online Store"],
    icon: ShoppingCart,
  },
  {
    number: "04",
    title: "Dashboards & Portals",
    description:
      "Organised digital dashboards and portals that make information, activities and workflows easier to manage.",
    tags: ["Data Display", "User Management", "Business Tools"],
    icon: MonitorSmartphone,
  },
];

const expertise = [
  {
    title: "Frontend Development",
    description:
      "Building responsive and interactive interfaces with attention to usability, performance and visual consistency.",
    skills: ["React", "JavaScript", "Responsive UI"],
  },
  {
    title: "Backend Development",
    description:
      "Developing application logic and server-side functionality to support reliable digital experiences.",
    skills: ["Node.js", "Express", "REST APIs"],
  },
  {
    title: "Database Integration",
    description:
      "Structuring and integrating application data to support business functionality and information management.",
    skills: ["MongoDB", "Data Modelling", "Integration"],
  },
  {
    title: "Performance & Experience",
    description:
      "Improving accessibility, responsiveness and the overall experience across different devices.",
    skills: ["Optimisation", "Accessibility", "Cross-device UI"],
  },
];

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

const deliverables = [
  {
    title: "Responsive Website Interface",
    description:
      "Layouts that adapt cleanly across desktop, tablet and mobile screens.",
  },
  {
    title: "Custom Website Functionality",
    description:
      "Purpose-built features shaped around your business workflow and goals.",
  },
  {
    title: "User-friendly Navigation",
    description:
      "A clear structure that helps visitors find information quickly and easily.",
  },
  {
    title: "Frontend Development",
    description:
      "Interactive, accessible interfaces built with modern web practices.",
  },
  {
    title: "Backend Integration",
    description:
      "APIs, databases and server logic connected to support the experience.",
  },
  {
    title: "Testing & Refinement",
    description:
      "Quality checks, fixes and final polish completed before launch.",
  },
];

const audience = [
  {
    title: "Startups & New Businesses",
    description:
      "Launch a credible digital presence that supports early growth.",
  },
  {
    title: "Growing Businesses",
    description:
      "Scale your website as your services, team and traffic grow.",
  },
  {
    title: "Established Companies",
    description:
      "Modernise digital experiences without disrupting daily operations.",
  },
  {
    title: "Entrepreneurs",
    description:
      "Turn a service or idea into a clear, professional web presence.",
  },
  {
    title: "Service-based Businesses",
    description:
      "Showcase your expertise and make enquiries easier to convert.",
  },
  {
    title: "E-commerce Businesses",
    description:
      "Create smooth product discovery with a streamlined purchasing flow.",
  },
];

const faqs = [
  {
    question: "How long does website development take?",
    answer:
      "The timeline depends on the website's complexity, features, content and project requirements. A clear scope and timely feedback help keep the project on track.",
    tags: ["Timeline", "Scope"],
  },
  {
    question: "Will my website work on mobile devices?",
    answer:
      "Yes. Responsive layouts are considered so the website can adapt to different screen sizes. Content and navigation are checked across mobile, tablet and desktop.",
    tags: ["Responsive", "Devices"],
  },
  {
    question: "Can you build custom web applications?",
    answer:
      "Yes. Web applications can be developed around your specific business workflows and functionality requirements. Features are planned according to your users and operational needs.",
    tags: ["Custom Build", "Web Apps"],
  },
  {
    question: "Can the website be expanded later?",
    answer:
      "The project structure and implementation can account for future features and changing business requirements. A modular build makes new sections and functionality easier to add.",
    tags: ["Scalable", "Future-ready"],
  },
];

export default function WebDevelopment() {
  return (
    <main className="nxc-web">
      <div className="nxc-web__container">
        <nav className="nxc-web__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>Web Development</span>
        </nav>

        {/* HERO */}
        <section className="nxc-web__hero">
          <div className="nxc-web__hero-copy">
            <span className="nxc-web__eyebrow">
              <Sparkles size={15} />
              WEB DEVELOPMENT
            </span>

            <span className="nxc-web__index">SERVICE 01 / 04</span>

            <h1>We build digital experiences that move businesses forward.</h1>

            <p>
              From business websites to custom web applications, we create
              digital experiences that combine functionality, usability and
              thoughtful design.
            </p>

            <div className="nxc-web__actions">
              <Link to="/contact" className="nxc-web__button">
                Discuss Your Project
                <ArrowUpRight size={18} />
              </Link>

              <a href="#web-intro" className="nxc-web__link">
                Explore service
                <ArrowDown size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-web__hero-art" aria-hidden="true">
            <div className="nxc-web__art-orbit nxc-web__art-orbit--one" />
            <div className="nxc-web__art-orbit nxc-web__art-orbit--two" />

            <div className="nxc-web__art-glass">
              <span>DIGITAL EXPERIENCES</span>

              <div className="nxc-web__art-icon">
                <Code2 size={76} strokeWidth={1.25} />
              </div>

              <strong>WEB DEVELOPMENT</strong>
              <small>01 / 04</small>
            </div>

            <span className="nxc-web__art-dot" />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-web__intro" id="web-intro">
          <div className="nxc-web__section-meta">
            <span>OUR APPROACH / 01</span>
            <span>CRAFTED FOR YOUR GOALS</span>
          </div>

          <div className="nxc-web__intro-grid">
            <h2>A better way to experience your brand.</h2>

            <p>
              Your website is more than an online presence. It is where people
              discover your business, understand your offerings and interact
              with your brand. We build digital experiences that make those
              interactions meaningful.
            </p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-web__offerings" id="web-offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">WHAT WE DO / 02</span>
            <h2>Digital solutions built around your business.</h2>
          </div>

          <div className="nxc-web__grid">
            {services.map((item) => {
              const ServiceIcon = item.icon;

              return (
                <article
                  className={`nxc-web__card ${
                    item.featured ? "is-featured" : ""
                  }`}
                  key={item.number}
                >
                  <div className="nxc-web__card-top">
                    <span>{item.number}</span>
                    <ServiceIcon size={27} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="nxc-web__tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <ArrowUpRight className="nxc-web__card-arrow" size={20} />
                </article>
              );
            })}
          </div>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">SKILLS & EXPERTISE / 03</span>
            <h2>Explore the skills behind our work.</h2>
          </div>

          <div className="nxc-web__grid">
            {expertise.map((item, index) => (
              <article className="nxc-web__card" key={item.title}>
                <div className="nxc-web__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 size={25} strokeWidth={1.5} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-web__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROCESS */}
        <section className="nxc-web__process">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">HOW WE WORK / 04</span>
            <h2>A thoughtful process from idea to launch.</h2>
          </div>

          <div className="nxc-web__process-grid">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-web__process-card" key={step.number}>
                  <div className="nxc-web__process-top">
                    <span>{step.number}</span>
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
          </div>
        </section>

        {/* TOOLS AND PLATFORMS */}
        <section className="nxc-web__toolkit">
          <div>
            <span className="nxc-web__eyebrow">05 — TOOLS & PLATFORMS</span>

            <h2>Technology that supports your ideas.</h2>

            <p>
              We bring together relevant technologies, platforms and development
              capabilities to support the requirements of each project.
            </p>
          </div>

          <div className="nxc-web__toolkit-list">
            {toolkit.map((item, index) => (
              <div key={item}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{item}</strong>
                <CheckCircle2 size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* PROJECT DELIVERABLES */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">PROJECT DELIVERABLES / 06</span>
            <h2>What you can expect from the project.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item, index) => (
              <article className="nxc-web__card" key={item.title}>
                <div className="nxc-web__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 size={24} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </CardSlider>
        </section>

        {/* WHO WE WORK WITH */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">WHO WE WORK WITH / 07</span>
            <h2>Made for businesses with goals to achieve.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            {audience.map((item, index) => (
              <article className="nxc-web__card" key={item.title}>
                <div className="nxc-web__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <ArrowUpRight size={23} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </CardSlider>
        </section>

        {/* FAQ */}
        <section className="nxc-web__offerings">
          <div className="nxc-web__section-heading">
            <span className="nxc-web__eyebrow">
              FREQUENTLY ASKED QUESTIONS / 08
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <div className="nxc-web__process-grid">
            {faqs.map((faq, index) => (
              <article className="nxc-web__process-card" key={faq.question}>
                <div className="nxc-web__process-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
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
          </div>
        </section>

        {/* BACK LINK */}
        <div className="nxc-web__back">
          <Link to="/services">
            <ArrowRight size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
