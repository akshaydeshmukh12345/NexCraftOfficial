import { Link } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
  Clapperboard,
  Film,
  Scissors,
  Palette,
  Music2,
  Video,
  MonitorPlay,
  WandSparkles,
  Play,
  Camera,
} from "lucide-react";
import CardSlider from "./CardSlider";
import "./VideoEditing.css";

const services = [
  {
    number: "01",
    title: "Social Media Reels",
    description:
      "Create engaging short-form videos designed for social platforms, brand communication and audience engagement.",
    tags: ["Instagram Reels", "Short-form Content", "Social Media"],
    icon: Play,
    featured: true,
  },
  {
    number: "02",
    title: "YouTube Video Editing",
    description:
      "Turn raw footage into structured and engaging videos with thoughtful cuts, pacing and visual storytelling.",
    tags: ["YouTube Videos", "Long-form Editing", "Content"],
    icon: MonitorPlay,
  },
  {
    number: "03",
    title: "Cinematic Editing",
    description:
      "Bring your footage together through creative sequencing, transitions and a considered visual direction.",
    tags: ["Visual Storytelling", "Transitions", "Editing"],
    icon: Film,
  },
  {
    number: "04",
    title: "Motion & Sound Design",
    description:
      "Support your video content with motion elements, sound effects and audio treatments.",
    tags: ["Motion Graphics", "Sound Effects", "Audio"],
    icon: Music2,
  },
  {
    number: "05",
    title: "Colour Grading",
    description:
      "Create a consistent visual mood through colour correction and grading across your footage.",
    tags: ["Colour Correction", "Visual Mood", "Consistency"],
    icon: Palette,
  },
  {
    number: "06",
    title: "Commercial & Ads",
    description:
      "Create focused video content for promotional campaigns, products and brand communication.",
    tags: ["Promotional Videos", "Brand Campaigns", "Ads"],
    icon: Camera,
  },
];

const expertise = [
  {
    title: "Video Storytelling",
    description:
      "Structuring footage into a clear narrative with attention to pacing, sequence and audience experience.",
    skills: ["Story Structure", "Scene Selection", "Visual Flow"],
  },
  {
    title: "Creative Editing",
    description:
      "Combining footage, transitions and visual elements to create a cohesive final video.",
    skills: ["Video Cuts", "Transitions", "Editing Flow"],
  },
  {
    title: "Motion & Visuals",
    description:
      "Adding motion elements and visual treatments to support the message and presentation.",
    skills: ["Motion Graphics", "Visual Effects", "Titles"],
  },
  {
    title: "Audio & Colour",
    description:
      "Refining the sound and visual appearance to bring consistency to the final output.",
    skills: ["Sound Design", "Audio Editing", "Colour Grading"],
  },
];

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

const deliverables = [
  {
    title: "Edited Video Content",
    description:
      "Clean, engaging edits shaped for your audience, message and platform.",
  },
  {
    title: "Social Media Reels",
    description:
      "Short-form vertical videos built to capture attention and keep it.",
  },
  {
    title: "YouTube Videos",
    description:
      "Structured long-form edits with pacing that keeps viewers watching.",
  },
  {
    title: "Cinematic Edits",
    description:
      "Story-driven sequences with thoughtful transitions and visual rhythm.",
  },
  {
    title: "Motion & Sound Design",
    description:
      "Graphics, effects and audio treatments that elevate the story.",
  },
  {
    title: "Colour Grading",
    description:
      "Consistent colour and mood that strengthen the overall visual tone.",
  },
];

const audience = [
  {
    title: "Startups & New Businesses",
    description:
      "Introduce your product, story and vision with focused video content.",
  },
  {
    title: "Growing Businesses",
    description:
      "Turn raw footage into polished videos that support your growth.",
  },
  {
    title: "Content Creators",
    description:
      "Keep your channel consistent with engaging, platform-ready edits.",
  },
  {
    title: "Personal Brands",
    description:
      "Share stories that feel authentic and true to your voice.",
  },
  {
    title: "Established Businesses",
    description:
      "Communicate launches, updates and campaigns with clarity.",
  },
  {
    title: "Marketing Teams",
    description:
      "Produce consistent, campaign-ready videos across channels.",
  },
];

const faqs = [
  {
    question: "What type of videos do you edit?",
    answer:
      "Our video editing services include social media reels, YouTube videos, cinematic edits, motion and sound design, colour grading and commercial videos. Each project is scoped around the footage you have and the platforms you need it for.",
    tags: ["Services", "Formats"],
  },
  {
    question: "Can you edit videos for social media?",
    answer:
      "Yes. Social media video editing includes short-form content and platform-focused video formats. Reels, shorts and other vertical formats can be edited to suit each platform's style.",
    tags: ["Reels", "Short-form"],
  },
  {
    question: "Do you provide colour grading?",
    answer:
      "Yes. Colour correction and grading can be included to create a consistent visual appearance and mood. Grading is applied across scenes to keep the final video cohesive.",
    tags: ["Colour", "Finishing"],
  },
  {
    question: "Can you work with existing footage?",
    answer:
      "Yes. Existing footage can be used as the source material for editing, depending on the project requirements. Footage can be organised, trimmed and edited around your story and output needs.",
    tags: ["Footage", "Workflow"],
  },
];

export default function VideoEditing() {
  return (
    <main className="nxc-video">
      <div className="nxc-video__container">
        {/* BREADCRUMB */}
        <nav className="nxc-video__breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/services">Services</Link>
          <span>/</span>
          <span>Video Editing</span>
        </nav>

        {/* HERO */}
        <section className="nxc-video__hero">
          <div className="nxc-video__hero-copy">
            <span className="nxc-video__eyebrow">
              <Sparkles size={15} />
              VIDEO EDITING
            </span>

            <span className="nxc-video__index">SERVICE 03 / 04</span>

            <h1>Every feeling. One story.</h1>

            <p>
              Don't just show something. Make them feel it. Bring your ideas to
              life through thoughtful editing, visual storytelling and creative
              video experiences.
            </p>

            <div className="nxc-video__actions">
              <Link to="/contact" className="nxc-video__button">
                Discuss Your Project
                <ArrowUpRight size={18} />
              </Link>

              <a href="#video-intro" className="nxc-video__link">
                Explore service
                <ArrowDown size={17} />
              </a>
            </div>
          </div>

          <div className="nxc-video__hero-art" aria-hidden="true">
            <div className="nxc-video__art-orbit nxc-video__art-orbit--one" />
            <div className="nxc-video__art-orbit nxc-video__art-orbit--two" />

            <div className="nxc-video__art-glass">
              <span>CREATIVE STORYTELLING</span>

              <div className="nxc-video__art-icon">
                <Clapperboard size={75} strokeWidth={1.25} />
              </div>

              <strong>VIDEO PRODUCTION</strong>
              <small>03 / 04</small>
            </div>

            <span className="nxc-video__art-dot" />
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="nxc-video__intro" id="video-intro">
          <div className="nxc-video__section-meta">
            <span>OUR APPROACH / 01</span>
            <span>STORIES THAT CONNECT</span>
          </div>

          <div className="nxc-video__intro-grid">
            <h2>Don't just show something. Make them feel it.</h2>

            <p>
              A good video is more than a collection of clips. It is a story
              built through timing, visuals, sound and emotion. We bring these
              elements together to create video content that communicates your
              ideas and connects with your audience.
            </p>
          </div>
        </section>

        {/* COMPLETE SERVICES */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">WHAT WE DO / 02</span>
            <h2>Video experiences built around your vision.</h2>
          </div>

          <CardSlider label="Video editing services">
            {services.map((item) => {
              const ServiceIcon = item.icon;

              return (
                <article
                  className={`nxc-video__card ${
                    item.featured ? "is-featured" : ""
                  }`}
                  key={item.number}
                >
                  <div className="nxc-video__card-top">
                    <span>{item.number}</span>
                    <ServiceIcon size={27} strokeWidth={1.5} />
                  </div>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <div className="nxc-video__tags">
                    {item.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>

                  <ArrowUpRight className="nxc-video__card-arrow" size={20} />
                </article>
              );
            })}
          </CardSlider>
        </section>

        {/* SKILLS AND EXPERTISE */}
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">SKILLS & EXPERTISE / 03</span>
            <h2>Every detail contributes to the story.</h2>
          </div>

          <div className="nxc-video__grid">
            {expertise.map((item, index) => (
              <article className="nxc-video__card" key={item.title}>
                <div className="nxc-video__card-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <CheckCircle2 size={25} strokeWidth={1.5} />
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <div className="nxc-video__tags">
                  {item.skills.map((skill) => (
                    <span key={skill}>{skill}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PROCESS */}
        <section className="nxc-video__process">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">HOW WE WORK / 04</span>
            <h2>From raw footage to a finished story.</h2>
          </div>

          <div className="nxc-video__process-grid">
            {process.map((step) => {
              const StepIcon = step.icon;

              return (
                <article className="nxc-video__process-card" key={step.number}>
                  <div className="nxc-video__process-top">
                    <span>{step.number}</span>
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
          </div>
        </section>

        {/* TOOLS AND PLATFORMS */}
        <section className="nxc-video__toolkit">
          <div>
            <span className="nxc-video__eyebrow">05 — TOOLS & PLATFORMS</span>

            <h2>Content made for the right platform.</h2>

            <p>
              Video formats and creative direction are considered according to
              the platform, audience and purpose of your content.
            </p>
          </div>

          <div className="nxc-video__toolkit-list">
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
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">
              PROJECT DELIVERABLES / 06
            </span>
            <h2>Creative outputs for your content.</h2>
          </div>

          <CardSlider label="Project deliverables" compact>
            {deliverables.map((item, index) => (
              <article className="nxc-video__card" key={item.title}>
                <div className="nxc-video__card-top">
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
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">WHO WE WORK WITH / 07</span>
            <h2>Stories for brands, creators and businesses.</h2>
          </div>

          <CardSlider label="Who we work with" compact>
            {audience.map((item, index) => (
              <article className="nxc-video__card" key={item.title}>
                <div className="nxc-video__card-top">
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
        <section className="nxc-video__offerings">
          <div className="nxc-video__section-heading">
            <span className="nxc-video__eyebrow">
              FREQUENTLY ASKED QUESTIONS / 08
            </span>
            <h2>Things you may want to know.</h2>
          </div>

          <div className="nxc-video__process-grid">
            {faqs.map((faq, index) => (
              <article className="nxc-video__process-card" key={faq.question}>
                <div className="nxc-video__process-top">
                  <span>{String(index + 1).padStart(2, "0")}</span>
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
          </div>
        </section>

        {/* BACK LINK */}
        <div className="nxc-video__back">
          <Link to="/services">
            <ArrowRight size={17} />
            Explore all services
          </Link>
        </div>
      </div>
    </main>
  );
}
