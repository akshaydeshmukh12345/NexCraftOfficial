import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Palette,
  Shapes,
  Type,
  Image,
  Lightbulb,
  Search,
  PencilRuler,
  Eye,
  Brush,
} from "lucide-react";
import CardSlider from "./CardSlider";
import "./GraphicDesigning.css";

const services = [
  {
    number: "01",
    title: "Brand Identity",
    description:
      "Build a recognisable brand identity through thoughtful visual elements that communicate your brand's personality.",
    tags: ["Brand Identity", "Visual Language", "Consistency"],
    icon: Shapes,
    featured: true,
  },
  {
    number: "02",
    title: "Creative Design",
    description:
      "Create engaging visual communication for your brand, campaigns and digital platforms.",
    tags: ["Creative Direction", "Visual Concepts", "Design"],
    icon: Palette,
  },
  {
    number: "03",
    title: "Typography & Layout",
    description:
      "Bring clarity and structure to your designs through considered typography, hierarchy and composition.",
    tags: ["Typography", "Layout Design", "Visual Hierarchy"],
    icon: Type,
  },
  {
    number: "04",
    title: "Marketing Collateral",
    description:
      "Design visual materials that support your brand communication and marketing activities.",
    tags: ["Marketing Materials", "Brand Communication", "Campaigns"],
    icon: Image,
  },
];

const expertise = [
  {
    title: "Visual Identity",
    description:
      "Creating a consistent visual direction that helps communicate your brand's character and values.",
    skills: ["Logo Design", "Brand Elements", "Visual Systems"],
  },
  {
    title: "Creative Composition",
    description:
      "Combining visual elements with a clear design structure and purposeful creative direction.",
    skills: ["Layout Design", "Composition", "Visual Balance"],
  },
  {
    title: "Typography Systems",
    description:
      "Using typography and hierarchy to make information clear, readable and visually consistent.",
    skills: ["Font Selection", "Typography", "Text Hierarchy"],
  },
  {
    title: "Digital & Print Design",
    description:
      "Developing visual assets suited to digital communication and print-based brand materials.",
    skills: ["Digital Creatives", "Print Design", "Marketing Graphics"],
  },
];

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

const deliverables = [
  {
    title: "Logo & Brand Identity",
    description:
      "A distinct visual mark that reflects your brand's personality and values.",
  },
  {
    title: "Brand Visual Elements",
    description:
      "Colour, typography and graphic elements that create a consistent look.",
  },
  {
    title: "Social Media Creatives",
    description:
      "Scroll-stopping visuals designed for each social media platform.",
  },
  {
    title: "Marketing Collateral",
    description:
      "Brochures, decks and campaign materials that stay consistently on-brand.",
  },
  {
    title: "Typography & Layout",
    description:
      "Clear hierarchy and composition that make information easy to read.",
  },
  {
    title: "Digital Graphics",
    description:
      "Campaign and web graphics prepared for digital channels and formats.",
  },
];

const audience = [
  {
    title: "Startups & New Businesses",
    description:
      "Build a credible brand identity and visual presence from the start.",
  },
  {
    title: "Growing Businesses",
    description:
      "Refresh and strengthen your visual communication as you scale.",
  },
  {
    title: "Established Brands",
    description:
      "Maintain consistency across campaigns, channels and touchpoints.",
  },
  {
    title: "Entrepreneurs",
    description:
      "Turn your personal brand into a recognisable visual presence.",
  },
  {
    title: "Personal Brands",
    description:
      "Create a distinct style that connects with your audience.",
  },
  {
    title: "Marketing Teams",
    description:
      "Get dependable design support for campaigns and product launches.",
  },
];

const faqs = [
  {
    question: "What graphic design services do you offer?",
    answer:
      "Our graphic designing services include brand identity, creative design, typography and layout, and marketing collateral. Each service can be taken individually or combined into a complete brand design project.",
    tags: ["Services", "Scope"],
  },
  {
    question: "Can you help create a brand identity?",
    answer:
      "Yes. Brand identity is one of our design service areas and can be approached according to your brand's requirements. We start with your values, audience and goals to shape a visual direction that fits.",
    tags: ["Branding", "Identity"],
  },
  {
    question: "Do you create social media creatives?",
    answer:
      "Yes. Social media creatives and digital campaign graphics are included in our design capabilities. Creatives can be adapted across platforms and formats while keeping your brand consistent.",
    tags: ["Social Media", "Digital"],
  },
  {
    question: "Do you provide print design?",
    answer:
      "Print and editorial design can be included depending on the project scope and required deliverables. From brochures and flyers to editorial layouts, files are prepared for the required print format.",
    tags: ["Print", "Editorial"],
  },
];

export default function GraphicDesigning() {
  return (
    <main className="nxc-graphic">
      <div className="nxc-graphic__container">
        {/* BREADCRUMB */}
        <nav className="nxc-graphic__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>Graphic Designing</span>
        </nav>

        {/* HERO */}
        <section className="nxc-graphic__hero">
          <div className="nxc-graphic__hero-copy">
            <span className="nxc-graphic__eyebrow">
              <Sparkles size={15} />
              GRAPHIC DESIGNING
            </span>

            <span className="nxc-graphic__index">SERVICE 04 / 04</span>

            <h1>Design with purpose. Make it visible.</h1>

            <p>
              Transform ideas into meaningful visual experiences through
              creative design, thoughtful composition and consistent brand
              communication.
            </p>

            <div className="nxc-graphic__actions">
              <Link to="/contact" className="nxc-graphic__button">
                Discuss Your Project
                <ArrowUpRight size={18} />
              </Link>

              <a href="#graphic-intro" className="nxc-graphic__link">
                Explore service
                <ArrowDown size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-graphic__hero-art" aria-hidden="true">
            <div className="nxc-graphic__art-orbit nxc-graphic__art-orbit--one" />
            <div className="nxc-graphic__art-orbit nxc-graphic__art-orbit--two" />

            <div className="nxc-graphic__art-glass">
              <span>CREATIVE EXPRESSION</span>

              <div className="nxc-graphic__art-icon">
                <Brush size={75} strokeWidth={1.25} />
              </div>

              <strong>GRAPHIC DESIGN</strong>
              <small>04 / 04</small>
            </div>

            <span className="nxc-graphic__art-dot" />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-graphic__intro" id="graphic-intro">
          <div className="nxc-graphic__section-meta">
            <span>OUR APPROACH / 01</span>
            <span>DESIGN THAT COMMUNICATES</span>
          </div>

          <div className="nxc-graphic__intro-grid">
            <h2>Good design is felt, not just seen.</h2>

            <p>
              Design is more than appearance. It is how a brand communicates,
              creates recognition and connects with people. We bring together
              creativity, visual structure and thoughtful execution to make your
              brand communication meaningful.
            </p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">WHAT WE DO / 02</span>
            <h2>Creative solutions for meaningful communication.</h2>
          </div>

          <div className="nxc-graphic__grid">
            {services.map((item) => {
              const ServiceIcon = item.icon;

              return (
                <article
                  className={`nxc-graphic__card ${
                    item.featured ? "is-featured" : ""
                  }`}
                  key={item.number}
                >
                  <div className="nxc-graphic__card-top">
                    <span>{item.number}</span>
                    <ServiceIcon size={27} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="nxc-graphic__tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <ArrowUpRight className="nxc-graphic__card-arrow" size={20} />
                </article>
              );
            })}
          </div>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              SKILLS & EXPERTISE / 03
            </span>
            <h2>Creative thinking meets visual precision.</h2>
          </div>

          <div className="nxc-graphic__grid">
            {expertise.map((item, index) => (
              <article className="nxc-graphic__card" key={item.title}>
                <div className="nxc-graphic__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 size={25} strokeWidth={1.5} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-graphic__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROCESS */}
        <section className="nxc-graphic__process">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">HOW WE WORK / 04</span>
            <h2>From an idea to a visual identity.</h2>
          </div>

          <div className="nxc-graphic__process-grid">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article
                  className="nxc-graphic__process-card"
                  key={step.number}
                >
                  <div className="nxc-graphic__process-top">
                    <span>{step.number}</span>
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
          </div>
        </section>

        {/* TOOLS AND PLATFORMS */}
        <section className="nxc-graphic__toolkit">
          <div>
            <span className="nxc-graphic__eyebrow">
              05 — DESIGN CAPABILITIES
            </span>

            <h2>Visual elements that shape your brand.</h2>

            <p>
              From brand identity to digital campaign graphics, every design
              element contributes to the way your brand communicates.
            </p>
          </div>

          <div className="nxc-graphic__toolkit-list">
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
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              PROJECT DELIVERABLES / 06
            </span>
            <h2>Design assets for your brand.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item, index) => (
              <article className="nxc-graphic__card" key={item.title}>
                <div className="nxc-graphic__card-top">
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
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">WHO WE WORK WITH / 07</span>
            <h2>Designing for brands at every stage.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            {audience.map((item, index) => (
              <article className="nxc-graphic__card" key={item.title}>
                <div className="nxc-graphic__card-top">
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
        <section className="nxc-graphic__offerings">
          <div className="nxc-graphic__section-heading">
            <span className="nxc-graphic__eyebrow">
              FREQUENTLY ASKED QUESTIONS / 08
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <div className="nxc-graphic__process-grid">
            {faqs.map((faq, index) => (
              <article className="nxc-graphic__process-card" key={faq.question}>
                <div className="nxc-graphic__process-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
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
          </div>
        </section>

        {/* BACK LINK */}
        <div className="nxc-graphic__back">
          <Link to="/services">
            <ArrowRight size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
