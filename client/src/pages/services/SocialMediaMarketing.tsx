import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Megaphone,
  Search,
  Target,
  BarChart3,
  Layers3,
  PenTool,
  TrendingUp,
  Lightbulb,
} from "lucide-react";
import CardSlider from "./CardSlider";
import "./SocialMediaMarketing.css";

const services = [
  {
    number: "01",
    title: "Social Media Management",
    description:
      "Build a consistent brand presence through planned content, platform management and meaningful audience interactions.",
    tags: ["Content Planning", "Brand Presence", "Engagement"],
    icon: Megaphone,
    featured: true,
  },
  {
    number: "02",
    title: "Search Engine Optimisation",
    description:
      "Improve your website's visibility through search-focused optimisation and a structured approach to organic discovery.",
    tags: ["Organic Visibility", "Keyword Research", "SEO"],
    icon: Search,
  },
  {
    number: "03",
    title: "Meta & Google Ads",
    description:
      "Reach relevant audiences through paid advertising campaigns designed around your business objectives.",
    tags: ["Paid Campaigns", "Audience Targeting", "Ad Strategy"],
    icon: Target,
  },
  {
    number: "04",
    title: "Content Strategy & Creation",
    description:
      "Create purposeful content that communicates your brand message and supports your digital marketing goals.",
    tags: ["Content Strategy", "Creative Direction", "Brand Messaging"],
    icon: PenTool,
  },
  {
    number: "05",
    title: "Analytics & Insights",
    description:
      "Understand campaign performance and audience behaviour through meaningful reporting and performance insights.",
    tags: ["Performance Tracking", "Reporting", "Insights"],
    icon: BarChart3,
  },
];

const expertise = [
  {
    title: "Social Media Strategy",
    description:
      "Developing a structured direction for your brand's social media presence, communication and content.",
    skills: ["Platform Planning", "Content Calendar", "Brand Positioning"],
  },
  {
    title: "Audience Research",
    description:
      "Understanding your audience and identifying relevant opportunities to improve reach and engagement.",
    skills: ["Audience Analysis", "Market Research", "Competitor Insights"],
  },
  {
    title: "Creative Content",
    description:
      "Creating platform-focused content that communicates your message with consistency and clarity.",
    skills: ["Creative Planning", "Visual Content", "Copywriting"],
  },
  {
    title: "Campaign Performance",
    description:
      "Monitoring campaign activity and using performance information to guide ongoing improvements.",
    skills: ["Campaign Tracking", "Analytics", "Performance Reports"],
  },
];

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

const deliverables = [
  {
    title: "Social Media Strategy",
    description:
      "A clear direction for platforms, content and brand communication.",
  },
  {
    title: "Content Planning",
    description:
      "Structured calendars that keep publishing consistent and purposeful.",
  },
  {
    title: "Creative Content",
    description:
      "Platform-ready posts that reflect your brand voice and message.",
  },
  {
    title: "Campaign Management",
    description:
      "Coordinated campaigns designed around your business goals.",
  },
  {
    title: "Audience Research",
    description:
      "Insights into who you speak to and where they spend their time.",
  },
  {
    title: "Performance Reporting",
    description:
      "Simple reports that connect activity to meaningful results.",
  },
];

const audience = [
  {
    title: "Startups & New Businesses",
    description:
      "Build brand awareness and a consistent digital voice.",
  },
  {
    title: "Growing Businesses",
    description:
      "Turn attention into engagement and measurable enquiries.",
  },
  {
    title: "Established Brands",
    description:
      "Strengthen brand presence across the right digital channels.",
  },
  {
    title: "Entrepreneurs",
    description:
      "Establish a credible, recognisable social media presence.",
  },
  {
    title: "Service-based Businesses",
    description:
      "Reach relevant audiences and build trust through useful content.",
  },
  {
    title: "E-commerce Businesses",
    description:
      "Support product discovery with engaging creatives and campaigns.",
  },
];

const faqs = [
  {
    question: "Which social media platforms do you work with?",
    answer:
      "The platform selection depends on your business, audience and marketing objectives. Our platform focus includes Instagram, Facebook, LinkedIn and YouTube. We recommend a focused channel mix based on where your audience is most active.",
    tags: ["Platforms", "Channel Mix"],
  },
  {
    question: "Do you provide social media content creation?",
    answer:
      "Yes. Content strategy and creation can be included as part of your social media marketing requirements. It can cover planning, creative direction and platform-ready content tailored to your brand.",
    tags: ["Content", "Creative"],
  },
  {
    question: "Can you manage paid advertising campaigns?",
    answer:
      "Yes. Paid campaign services include Meta and Google advertising, based on your campaign objectives and requirements. Campaigns are structured around clear goals, target audiences and measurable outcomes.",
    tags: ["Paid Ads", "Campaigns"],
  },
  {
    question: "How do you measure marketing performance?",
    answer:
      "Performance can be reviewed through relevant campaign metrics, audience insights and reporting. The focus is on insights that help refine content, targeting and campaign decisions.",
    tags: ["Analytics", "Reporting"],
  },
];

export default function SocialMediaMarketing() {
  return (
    <main className="nxc-smm">
      <div className="nxc-smm__container">
        {/* BREADCRUMB */}
        <nav className="nxc-smm__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>Social Media Marketing</span>
        </nav>

        {/* HERO */}
        <section className="nxc-smm__hero">
          <div className="nxc-smm__hero-copy">
            <span className="nxc-smm__eyebrow">
              <Sparkles size={15} />
              SOCIAL MEDIA MARKETING
            </span>

            <span className="nxc-smm__index">SERVICE 02 / 04</span>

            <h1>Make your brand impossible to ignore.</h1>

            <p>
              Build your digital presence, connect with your audience and
              communicate your brand through purposeful social media and digital
              marketing strategies.
            </p>

            <div className="nxc-smm__actions">
              <Link to="/contact" className="nxc-smm__button">
                Discuss Your Project
                <ArrowUpRight size={18} />
              </Link>

              <a href="#smm-intro" className="nxc-smm__link">
                Explore service
                <ArrowDown size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-smm__hero-art" aria-hidden="true">
            <div className="nxc-smm__art-orbit nxc-smm__art-orbit--one" />
            <div className="nxc-smm__art-orbit nxc-smm__art-orbit--two" />

            <div className="nxc-smm__art-glass">
              <span>BRAND GROWTH</span>

              <div className="nxc-smm__art-icon">
                <Megaphone size={76} strokeWidth={1.25} />
              </div>

              <strong>SOCIAL MEDIA</strong>
              <small>02 / 04</small>
            </div>

            <span className="nxc-smm__art-dot" />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-smm__intro" id="smm-intro">
          <div className="nxc-smm__section-meta">
            <span>OUR APPROACH / 01</span>
            <span>ATTENTION IS EARNED</span>
          </div>

          <div className="nxc-smm__intro-grid">
            <h2>Make every interaction count.</h2>

            <p>
              A strong digital presence takes more than simply posting content.
              It requires a clear strategy, consistent communication and an
              understanding of the people you want to reach. We bring these
              elements together to support your brand's digital growth.
            </p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">WHAT WE DO / 02</span>
            <h2>Marketing solutions for a stronger digital presence.</h2>
          </div>

          <CardSlider label="Social media marketing services">
            {services.map((item) => {
              const ServiceIcon = item.icon;

              return (
                <article
                  className={`nxc-smm__card ${
                    item.featured ? "is-featured" : ""
                  }`}
                  key={item.number}
                >
                  <div className="nxc-smm__card-top">
                    <span>{item.number}</span>
                    <ServiceIcon size={27} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="nxc-smm__tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <ArrowUpRight className="nxc-smm__card-arrow" size={20} />
                </article>
              );
            })}
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">SKILLS & EXPERTISE / 03</span>
            <h2>Strategy, creativity and performance.</h2>
          </div>

          <div className="nxc-smm__grid">
            {expertise.map((item, index) => (
              <article className="nxc-smm__card" key={item.title}>
                <div className="nxc-smm__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 size={25} strokeWidth={1.5} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-smm__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROCESS */}
        <section className="nxc-smm__process">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">HOW WE WORK / 04</span>
            <h2>A clear strategy. Consistent execution.</h2>
          </div>

          <div className="nxc-smm__process-grid">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-smm__process-card" key={step.number}>
                  <div className="nxc-smm__process-top">
                    <span>{step.number}</span>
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
          </div>
        </section>

        {/* TOOLS AND PLATFORMS */}
        <section className="nxc-smm__toolkit">
          <div>
            <span className="nxc-smm__eyebrow">05 — TOOLS & PLATFORMS</span>

            <h2>Where your brand meets its audience.</h2>

            <p>
              We consider the platforms and marketing channels that align with
              your audience, communication style and business objectives.
            </p>
          </div>

          <div className="nxc-smm__toolkit-list">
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
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">PROJECT DELIVERABLES / 06</span>
            <h2>What your marketing project can include.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item, index) => (
              <article className="nxc-smm__card" key={item.title}>
                <div className="nxc-smm__card-top">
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
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">WHO WE WORK WITH / 07</span>
            <h2>Helping brands find their digital voice.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            {audience.map((item, index) => (
              <article className="nxc-smm__card" key={item.title}>
                <div className="nxc-smm__card-top">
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
        <section className="nxc-smm__offerings">
          <div className="nxc-smm__section-heading">
            <span className="nxc-smm__eyebrow">
              FREQUENTLY ASKED QUESTIONS / 08
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <div className="nxc-smm__process-grid">
            {faqs.map((faq, index) => (
              <article className="nxc-smm__process-card" key={faq.question}>
                <div className="nxc-smm__process-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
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
          </div>
        </section>

        {/* BACK LINK */}
        <div className="nxc-smm__back">
          <Link to="/services">
            <ArrowRight size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
