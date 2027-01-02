import { expertiseByCategory, deliverablesByCategory } from "./serviceTopics";
import ServiceCardLink from "./ServiceCardLink";
import { AudienceCards, DetailIcon } from "../../components/ServiceVisual";
import HoverArrow from "../../components/HoverArrow";
import { useServiceContent, type Service } from "../../services/baseApi";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  Clapperboard,
  Scissors,
  Video,
  WandSparkles,
} from "lucide-react";
import OfferingCards from "./OfferingCards";
import CardSlider, { ResponsiveCards } from "./CardSlider";
import "./VideoEditing.css";

const process = [
  {
    number: "01",
    title: "Understand",
    description:
      "Understand your objective, target audience, footage and creative direction.",
    points: [
      "Objective & audience",
      "Footage review",
      "Creative direction",
      "Output requirements",
    ],
    icon: SearchIcon,
  },
  {
    number: "02",
    title: "Edit",
    description:
      "Organise the footage and build the video through cuts, sequencing and creative editing.",
    points: [
      "Footage organisation",
      "Cuts & sequencing",
      "Pacing & storytelling",
      "Music & sound sync",
    ],
    icon: Scissors,
  },
  {
    number: "03",
    title: "Refine",
    description:
      "Improve the visual flow, audio, colour and details through refinement.",
    points: [
      "Motion & sound polish",
      "Colour correction",
      "Transitions & titles",
      "Detail review",
    ],
    icon: WandSparkles,
  },
  {
    number: "04",
    title: "Deliver",
    description:
      "Prepare the final video according to the required platform and output format.",
    points: [
      "Platform-ready exports",
      "Format & aspect ratios",
      "Final quality check",
      "Organised delivery",
    ],
    icon: Video,
  },
];

function SearchIcon(props: React.ComponentProps<typeof Clapperboard>) {
  return <Clapperboard {...props} />;
}

const toolkit = ["Instagram", "YouTube", "TikTok", "Web & Digital Campaigns"];

export default function VideoEditing({ service }: { service: Service }) {
  const expertise = expertiseByCategory[service.category];
  const deliverables = deliverablesByCategory[service.category];
  const { audience, faqs, isLoading, isError } = useServiceContent(service);
  return (
    <main className="nxc-video">
      <div className="nxc-video__container">
        {/* BREADCRUMB */}
        <nav className="nxc-video__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>{service.title}</span>
        </nav>

        {/* HERO */}
        <section className="nxc-video__hero">
          <div className="nxc-video__hero-copy">
            <span className="nxc-video__eyebrow">
              <Sparkles size={15} />
              {(service.shortTitle || service.title).toUpperCase()}
            </span>

            <h1>Every feeling. One story.</h1>

            <p>{service.description}</p>

            <div className="nxc-video__actions">
              <Link to={"/contact?service=" + encodeURIComponent(service.slug) + "#project-enquiry"} className="nxc-video__button">
                Discuss Your Project
                <HoverArrow size={18} />
              </Link>

              <a href="#video-intro" className="nxc-video__link">
                Explore service
                <HoverArrow direction="down" size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-video__hero-art" aria-hidden="true">
            <div className="service-hero-frame">
              <img className="service-hero-image" src="/images/service-video.webp" alt="" fetchPriority="high" />
              <strong className="service-hero-caption">{service.visualLabel || service.title}</strong>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-video__intro" id="video-intro">
          <div className="nxc-video__section-meta">
            <span>OUR APPROACH</span>
            <span>STORIES THAT CONNECT</span>
          </div>

          <div className="nxc-video__intro-grid">
            <h2>Don't just show something. Make them feel it.</h2>

            <p>{service.overview || service.description}</p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">WHAT WE DO</span>
            <h2>Video experiences built around your vision.</h2>
          </div>

          <CardSlider label="Video editing services">
            <OfferingCards details={service.details} prefix="nxc-video" />
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">SKILLS & EXPERTISE</span>
            <h2>Every detail contributes to the story.</h2>
          </div>

          <ResponsiveCards grid="nxc-video__grid" label="skills and expertise">
            {expertise.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-video__card" key={item.title}>
                <div className="nxc-video__card-top">
                  <DetailIcon title={item.title} />
                  <HoverArrow size={20} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-video__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </ServiceCardLink>
            ))}
          </ResponsiveCards>
        </section>

        {/* PROCESS */}
        <section className="nxc-video__process">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">HOW WE WORK</span>
            <h2>From raw footage to a finished story.</h2>
          </div>

          <ResponsiveCards grid="nxc-video__process-grid" label="how we work">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-video__process-card" key={step.number}>
                  <div className="nxc-video__process-top">
                    <StepIcon size={24} />
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>

                  <ul className="nxc-video__points">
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
        <section className="nxc-video__toolkit">
          <div>
            <span className="nxc-video__eyebrow">TOOLS & PLATFORMS</span>

            <h2>Content made for the right platform.</h2>

            <p>
              Video formats and creative direction are considered according to
              the platform, audience and purpose of your content.
            </p>
          </div>

          <div className="nxc-video__toolkit-list">
            {toolkit.map((item) => (
              <div key={item}>
                <strong>{item}</strong>
                <CheckCircle2 size={18} />
              </div>
            ))}
          </div>
        </section>

        {/* PROJECT DELIVERABLES */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">
              PROJECT DELIVERABLES
            </span>
            <h2>Creative outputs for your content.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item) => (
              <ServiceCardLink title={item.title} className="nxc-video__card" key={item.title}>
                <div className="nxc-video__card-top">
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
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">WHO WE WORK WITH</span>
            <h2>Stories for brands, creators and businesses.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            <AudienceCards audience={audience} category={service.category} prefix="nxc-video" />
          </CardSlider>
        </section>

        {/* FAQ */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <ResponsiveCards grid="nxc-video__process-grid" label="service FAQs">
            {!faqs.length && <p>{isLoading ? "Loading FAQs..." : isError ? "FAQs temporarily unavailable." : "No FAQs available."}</p>}
            {faqs.map((faq) => (
              <article className="nxc-video__process-card" key={faq._id}>
                <div className="nxc-video__process-top">
                  <CheckCircle2 size={22} />
                </div>

                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>

                <div className="nxc-video__tags">
                  {faq.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </ResponsiveCards>
        </section>

        {/* BACK LINK */}
        <div className="nxc-video__back">
          <Link to="/services">
            <HoverArrow size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
