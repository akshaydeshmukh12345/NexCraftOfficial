import CardSlider from "./services/CardSlider";
import "./About.css";

const philosophyItems = [
  {
    number: "01",
    icon: "✳",
    title: "Creativity",
    description:
      "Exploring thoughtful possibilities and finding clear ways to express ideas.",
  },
  {
    number: "02",
    icon: "♧",
    title: "Collaboration",
    description:
      "Bringing different perspectives together around a shared purpose.",
  },
  {
    number: "03",
    icon: "▱",
    title: "Purposeful design",
    description:
      "Making considered choices that support the message and the people using it.",
  },
  {
    number: "04",
    icon: "ϟ",
    title: "Innovation",
    description:
      "Staying curious about new tools and approaches without following trends blindly.",
  },
  {
    number: "05",
    icon: "▤",
    title: "Continuous learning",
    description:
      "Learning from the process and applying that perspective to future work.",
  },
  {
    number: "06",
    icon: "✓",
    title: "Quality execution",
    description:
      "Giving the details care from the first conversation through delivery.",
  },
];

const approachItems = [
  {
    icon: "▱",
    title: "Disciplines collaborate.",
    description:
      "Creative, design and technical skills work together from the start.",
  },
  {
    icon: "◎",
    title: "Purpose guides choices.",
    description:
      "Every decision is aligned with the goals and the bigger picture.",
  },
  {
    icon: "☷",
    title: "Scope is discussed.",
    description: "We keep things clear, practical and aligned at every stage.",
  },
];

const capabilities = [
  {
    icon: "</>",
    title: "Web Development",
    href: "/services#web-development",
  },
  {
    icon: "▥",
    title: "Social Media & Digital Marketing",
    href: "/services#social-media-marketing",
  },
  {
    icon: "▷",
    title: "Video Editing",
    href: "/services#video-editing",
  },
  {
    icon: "♧",
    title: "Graphic Designing",
    href: "/services#graphic-designing",
  },
];

export default function About() {
  return (
    <main className="about-page">
      {/* HERO */}
      <section className="about-card about-hero">
        <div className="about-hero__content">
          <span className="about-eyebrow">ABOUT NEXCRAFT / 01</span>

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
            Let's build something together <span>↗</span>
          </a>
        </div>

        <div className="about-visual about-visual--hero" aria-hidden="true">
          <div className="about-glass-panel panel-one" />
          <div className="about-glass-panel panel-two" />
          <div className="about-glass-panel panel-three" />
        </div>
      </section>

      {/* OUR STORY */}
      <section className="about-card about-story">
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
      <section className="about-purpose-grid">
        <article className="about-card about-purpose-card">
          <div className="about-icon-box">
            <span>◎</span>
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
            <span>♧</span>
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
      </section>

      {/* PHILOSOPHY */}
      <section className="about-card about-philosophy">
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
                <span>{item.icon}</span>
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
      <section className="about-card about-approach">
        <div className="about-section-heading">
          <span className="about-eyebrow">
            WHAT MAKES OUR APPROACH DIFFERENT
          </span>

          <h2>
            Different skills, connected by <span>purpose.</span>
          </h2>
        </div>

        <div className="about-approach-grid">
          {approachItems.map((item) => (
            <article className="about-mini-card" key={item.title}>
              <div className="about-icon-box about-icon-box--small">
                <span>{item.icon}</span>
              </div>

              <div className="about-mini-card__content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="about-card about-capabilities">
        <div className="about-section-heading">
          <h2>
            Different disciplines, <span>one collective.</span>
          </h2>
        </div>

        <div className="about-capabilities-grid">
          {capabilities.map((item) => (
            <a
              href={item.href}
              className="about-capability-card"
              key={item.title}
            >
              <span className="about-icon-box about-icon-box--small">
                {item.icon}
              </span>

              <strong>{item.title}</strong>

              <span className="about-capability-arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          ))}
        </div>
      </section>
    </main>
  );
}
