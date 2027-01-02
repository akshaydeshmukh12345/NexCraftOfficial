import { Sparkles, Users, PenTool, Zap, BookOpen, BadgeCheck, Layers, Target, ListChecks, Eye, Rocket, Code2, Megaphone, Clapperboard, Palette } from "lucide-react";
import HoverArrow from "../components/HoverArrow";
import CardSlider, { ResponsiveCards } from "./services/CardSlider";
import "./About.css";

const philosophyItems = [
  {
    number: "01",
    icon: Sparkles,
    title: "Creativity",
    description:
      "Exploring thoughtful possibilities and finding clear ways to express ideas.",
  },
  {
    number: "02",
    icon: Users,
    title: "Collaboration",
    description:
      "Bringing different perspectives together around a shared purpose.",
  },
  {
    number: "03",
    icon: PenTool,
    title: "Purposeful design",
    description:
      "Making considered choices that support the message and the people using it.",
  },
  {
    number: "04",
    icon: Zap,
    title: "Innovation",
    description:
      "Staying curious about new tools and approaches without following trends blindly.",
  },
  {
    number: "05",
    icon: BookOpen,
    title: "Continuous learning",
    description:
      "Learning from the process and applying that perspective to future work.",
  },
  {
    number: "06",
    icon: BadgeCheck,
    title: "Quality execution",
    description:
      "Giving the details care from the first conversation through delivery.",
  },
];

const approachItems = [
  {
    icon: Layers,
    title: "Disciplines collaborate.",
    description:
      "Creative, design and technical skills work together from the start.",
  },
  {
    icon: Target,
    title: "Purpose guides choices.",
    description:
      "Every decision is aligned with the goals and the bigger picture.",
  },
  {
    icon: ListChecks,
    title: "Scope is discussed.",
    description: "We keep things clear, practical and aligned at every stage.",
  },
];

import { refreshContent, servicePath, useGetServicesQuery } from "../services/baseApi";

const icons = { "web-development": Code2, "digital-marketing": Megaphone, "video-editing": Clapperboard, "graphic-design": Palette };

export default function About() {
  const { data: capabilities = [] } = useGetServicesQuery(undefined, refreshContent);
  return (
    <main className="about-page">
      {/* HERO */}
      <section className="about-card about-hero">
        <div className="about-hero__content">
          <span className="about-eyebrow">ABOUT NEXCRAFT</span>

          <h1>
            Different minds.
            <br />
            <span>One shared vision.</span>
          </h1>

          <p>
            NexCraft is an independent creative collective bringing together
            creative thinking, design and technology to create meaningful
            digital experiences and brand solutions.
          </p>

          <a href="/contact" className="about-primary-button">
            Let's build something together <span><HoverArrow /></span>
          </a>
        </div>

        <div className="about-visual about-visual--hero" aria-hidden="true">
          <div className="about-glass-panel panel-one" />
          <div className="about-glass-panel panel-two" />
          <div className="about-glass-panel panel-three" />
        </div>
      </section>

      {/* OUR STORY */}
      <section id="our-story" className="about-card about-story">
        <div className="about-story__content">
          <span className="about-eyebrow">OUR STORY</span>

          <h2>
            A collective built
            <br />
            around <span>possibility.</span>
          </h2>

          <p>
            NexCraft brings together different creative perspectives and
            technical skills to explore, build and deliver digital experiences.
            We're guided by curiosity, clear communication and a shared focus on
            creating meaningful digital experiences.
          </p>
        </div>

        <div className="about-visual about-visual--story" aria-hidden="true">
          <div className="story-glass story-glass--one" />
          <div className="story-glass story-glass--two" />
          <div className="story-glass story-glass--three" />
          <div className="story-glass story-glass--four" />
        </div>
      </section>

      {/* VISION AND MISSION */}
      <ResponsiveCards grid="about-purpose-grid" label="vision and mission" as="section">
        <article className="about-card about-purpose-card">
          <div className="about-icon-box">
            <Eye aria-hidden="true" size={29} />
          </div>

          <div className="about-purpose-content">
            <h3>Our Vision</h3>

            <h4>Turn bold ideas into meaningful experiences.</h4>

            <p>
              To help brands communicate, connect and grow through creativity
              and technology.
            </p>
          </div>
        </article>

        <article className="about-card about-purpose-card">
          <div className="about-icon-box">
            <Rocket aria-hidden="true" size={29} />
          </div>

          <div className="about-purpose-content">
            <h3>Our Mission</h3>

            <h4>Bring creative thinking and execution together.</h4>

            <p>
              To develop thoughtful digital solutions by combining creative
              perspectives with purposeful technical execution.
            </p>
          </div>
        </article>
      </ResponsiveCards>

      {/* PHILOSOPHY */}
      <section id="why-nexcraft" className="about-card about-philosophy">
        <div className="about-section-heading">
          <span className="about-eyebrow">OUR PHILOSOPHY</span>

          <h2>
            Make the work <span>matter.</span>
          </h2>
        </div>

        <CardSlider label="Our philosophy" className="about-philosophy-slider">
          {philosophyItems.map((item) => (
            <article className="about-mini-card" key={item.number}>
              <div className="about-icon-box about-icon-box--small">
                <item.icon aria-hidden="true" size={23} strokeWidth={1.7} />
              </div>

              <div className="about-mini-card__content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </CardSlider>
      </section>

      {/* APPROACH */}
      <section id="our-approach" className="about-card about-approach">
        <div className="about-section-heading">
          <span className="about-eyebrow">
            WHAT MAKES OUR APPROACH DIFFERENT
          </span>

          <h2>
            Different skills, connected by <span>purpose.</span>
          </h2>
        </div>

        <ResponsiveCards grid="about-approach-grid" label="our approach">
          {approachItems.map((item) => (
            <article className="about-mini-card" key={item.title}>
              <div className="about-icon-box about-icon-box--small">
                <item.icon aria-hidden="true" size={23} strokeWidth={1.7} />
              </div>

              <div className="about-mini-card__content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </ResponsiveCards>
      </section>

      {/* CAPABILITIES */}
      <section className="about-card about-capabilities">
        <div className="about-section-heading">
          <h2>
            Different disciplines, <span>one collective.</span>
          </h2>
        </div>

        <ResponsiveCards grid="about-capabilities-grid" label="capabilities">
          {capabilities.map((item) => {
            const Icon = icons[item.category] ?? Layers;
            return (
              <a
                href={servicePath(item)}
                className="about-capability-card"
                key={item.title}
              >
                <span className="about-icon-box about-icon-box--small">
                  <Icon aria-hidden="true" size={23} strokeWidth={1.7} />
                </span>

                <strong>{item.title}</strong>

                <span className="about-capability-arrow" aria-hidden="true">
                  <HoverArrow />
                </span>
              </a>
            );
          })}
        </ResponsiveCards>
      </section>
    </main>
  );
}
