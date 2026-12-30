import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Layers3,
  Code2,
  HeartPulse,
  TrendingUp,
  Palette,
  Search,
  Rocket,
  Trophy,
  Users,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ShieldCheck,
  Zap,
  Image as ImageIcon,
  Play,
} from "lucide-react";
import { useGetPortfolioQuery } from "../services/baseApi";
import CardSlider from "./services/CardSlider";
import "./Portfolio.css";

type Project = {
  _id?: string;
  id?: string;
  title: string;
  category: string;
  description?: string;
  heroImage?: string;
  image?: string;
  thumbnail?: string;
  technologies?: string[];
  projectUrl?: string;
};

type PortfolioStats = {
  projectsDelivered?: number;
  happyClients?: number;
  industriesServed?: number;
};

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
    description: "Create the right strategy and meaningful user experiences.",
    icon: Layers3,
  },
  {
    number: "03",
    title: "Develop",
    description: "Build, test and refine every part of the solution.",
    icon: Code2,
  },
  {
    number: "04",
    title: "Launch",
    description: "Deliver the final product and ensure a smooth launch.",
    icon: Rocket,
  },
];

const categories = [
  "All Projects",
  "Web Development",
  "Digital Marketing",
  "Video Editing",
  "Graphic Design",
];

const categoryMap: Record<string, string> = {
  "Web Development": "web-development",
  "Digital Marketing": "digital-marketing",
  "Video Editing": "video-editing",
  "Graphic Design": "graphic-design",
};

const formatCategory = (category: string) => {
  const matchingCategory = Object.entries(categoryMap).find(
    ([, slug]) => slug === category?.toLowerCase(),
  );

  if (matchingCategory) return matchingCategory[0];

  return category
    ?.split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function Portfolio() {
  const [activeCategory, setActiveCategory] = useState("All Projects");

  const {
    data: portfolioResponse,
    isLoading: loading,
    isError,
  } = useGetPortfolioQuery();

  const projects: Project[] = portfolioResponse?.data ?? [];

  // Backend currently does not provide portfolio statistics.
  const stats: PortfolioStats = {};

  const error = isError
    ? "Unable to load portfolio projects. Please try again later."
    : "";

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All Projects") return projects;

    const selectedCategory = categoryMap[activeCategory];

    return projects.filter(
      (project) => project.category?.toLowerCase() === selectedCategory,
    );
  }, [projects, activeCategory]);

  const projectCards = filteredProjects.map((project) => (
    <article
      className="portfolio-project-card"
      key={project._id ?? project.id ?? project.title}
    >
      <div className="portfolio-project-image">
        {project.heroImage || project.image || project.thumbnail ? (
          <img
            src={project.heroImage || project.image || project.thumbnail}
            alt={project.title}
            loading="lazy"
          />
        ) : (
          <div className="portfolio-project-image-placeholder">
            <ImageIcon size={36} />
          </div>
        )}

        <span className="portfolio-project-category">
          {formatCategory(project.category)}
        </span>

        {project.projectUrl && (
          <a
            href={project.projectUrl}
            target="_blank"
            rel="noreferrer"
            className="portfolio-project-overlay"
            aria-label={`View ${project.title}`}
          >
            <ArrowUpRight size={23} />
          </a>
        )}
      </div>

      <div className="portfolio-project-info">
        <div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>

        {project.projectUrl && (
          <a
            href={project.projectUrl}
            target="_blank"
            rel="noreferrer"
            className="portfolio-project-link"
            aria-label={`Open ${project.title}`}
          >
            <ArrowUpRight size={19} />
          </a>
        )}
      </div>

      {project.technologies?.length ? (
        <div className="portfolio-project-technologies">
          {project.technologies.map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
        </div>
      ) : null}
    </article>
  ));

  return (
    <main className="portfolio-page">
      <div className="portfolio-container">
        {/* HERO */}
        <section className="portfolio-hero">
          <div className="portfolio-hero-content">
            <span className="portfolio-eyebrow">
              <span className="portfolio-eyebrow-line" />
              OUR PORTFOLIO
            </span>

            <h1>
              Ideas Turned into
              <span> Digital Experiences.</span>
            </h1>

            <p className="portfolio-hero-description">
              A collection of our work across web development, design, marketing
              and creative production.
            </p>

            <div className="portfolio-hero-actions">
              <a href="#featured-projects" className="portfolio-primary-btn">
                Explore Projects <ArrowUpRight size={17} />
              </a>

              <a href="#portfolio-process" className="portfolio-secondary-btn">
                Our Approach <ArrowRight size={17} />
              </a>
            </div>

            <div className="portfolio-hero-highlights">
              <span>
                <Layers3 size={18} /> Real Projects
              </span>
              <span>
                <Zap size={18} /> Multiple Industries
              </span>
              <span>
                <ShieldCheck size={18} /> Quality Delivery
              </span>
            </div>
          </div>

          <div className="portfolio-hero-visual">
            <div className="portfolio-hero-glow" />
            <div className="portfolio-hero-orbit orbit-one" />
            <div className="portfolio-hero-orbit orbit-two" />

            <div className="portfolio-floating-icon portfolio-code">
              <Code2 size={29} />
            </div>

            <div className="portfolio-floating-icon portfolio-image">
              <Palette size={29} />
            </div>

            <div className="portfolio-floating-icon portfolio-layers">
              <Layers3 size={29} />
            </div>

            <div className="portfolio-floating-icon portfolio-play">
              <Play size={27} fill="currentColor" />
            </div>

            <div className="portfolio-browser">
              <div className="portfolio-browser-header">
                <span className="portfolio-browser-dot" />
                <strong>NexCraft Digital Studio</strong>

                <div className="portfolio-browser-controls">
                  <i />
                  <i />
                  <i />
                </div>
              </div>

              <div className="portfolio-browser-content">
                <div className="portfolio-browser-tile tile-blue">
                  <HeartPulse size={31} />
                  <span>Digital Products</span>
                </div>

                <div className="portfolio-browser-tile tile-dark">
                  <TrendingUp size={31} />
                  <span>Smart Solutions</span>
                </div>

                <div className="portfolio-browser-tile tile-green">
                  <ChartNoAxesCombined size={31} />
                  <span>Business Growth</span>
                </div>

                <div className="portfolio-browser-tile tile-purple">
                  <Palette size={31} />
                  <span>Creative Design</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED PROJECTS */}
        <section className="portfolio-projects-section" id="featured-projects">
          <div className="portfolio-projects-heading">
            <div>
              <span className="portfolio-eyebrow">
                <span className="portfolio-eyebrow-line" />
                OUR WORK
              </span>

              <h2>Featured Projects</h2>

              <p className="portfolio-section-description">
                Explore the digital experiences and solutions we've created.
              </p>
            </div>

            <div className="portfolio-project-count">
              <Layers3 size={17} />
              <span>
                {loading ? "Loading projects" : `${projects.length} Projects`}
              </span>
            </div>
          </div>

          <div className="portfolio-filters">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={
                  activeCategory === category
                    ? "portfolio-filter active"
                    : "portfolio-filter"
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="portfolio-project-grid">
              {[1, 2, 3].map((item) => (
                <div className="portfolio-project-skeleton" key={item}>
                  <div className="portfolio-skeleton-image" />
                  <div className="portfolio-skeleton-line" />
                  <div className="portfolio-skeleton-line short" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="portfolio-empty-state">
              <BriefcaseBusiness size={30} />
              <h3>Projects will appear here</h3>
              <p>{error}</p>
            </div>
          ) : filteredProjects.length > 4 ? (
            <CardSlider
              key={activeCategory}
              label="Portfolio projects"
              className="portfolio-project-slider"
            >
              {projectCards}
            </CardSlider>
          ) : filteredProjects.length > 0 ? (
            <div className="portfolio-project-grid">{projectCards}</div>
          ) : (
            <div className="portfolio-empty-state">
              <BriefcaseBusiness size={30} />
              <h3>No projects available yet</h3>
              <p>Published projects will appear here.</p>
            </div>
          )}
        </section>

        {/* PROCESS */}
        <section className="portfolio-process-section" id="portfolio-process">
          <div className="portfolio-process-intro">
            <span className="portfolio-eyebrow">
              <span className="portfolio-eyebrow-line" />
              HOW WE WORK
            </span>

            <h2>
              From Idea to
              <span> Final Product.</span>
            </h2>

            <p>
              A structured and collaborative approach to turn your vision into a
              real, impactful solution.
            </p>
          </div>

          <div className="portfolio-process-grid">
            {processSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="portfolio-process-card" key={step.number}>
                  <div className="portfolio-process-icon">
                    <Icon size={27} />
                  </div>

                  <span className="portfolio-process-number">
                    {step.number}
                  </span>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </div>
        </section>

        {/* IMPACT */}
        <section className="portfolio-impact-section">
          <div className="portfolio-impact-intro">
            <span className="portfolio-eyebrow">
              <span className="portfolio-eyebrow-line" />
              THE IMPACT
            </span>

            <h2>
              Real Work.
              <span> Real Results.</span>
            </h2>

            <p>
              Projects that have helped brands grow, engage and create a
              stronger digital presence.
            </p>
          </div>

          <div className="portfolio-impact-grid">
            <article className="portfolio-impact-card">
              <div className="portfolio-impact-icon">
                <Trophy size={25} />
              </div>
              <strong>{stats.projectsDelivered ?? "—"}</strong>
              <span>Projects Delivered</span>
            </article>

            <article className="portfolio-impact-card">
              <div className="portfolio-impact-icon">
                <Users size={25} />
              </div>
              <strong>{stats.happyClients ?? "—"}</strong>
              <span>Happy Clients</span>
            </article>

            <article className="portfolio-impact-card">
              <div className="portfolio-impact-icon">
                <TrendingUp size={25} />
              </div>
              <strong>{stats.industriesServed ?? "—"}</strong>
              <span>Industries Served</span>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
