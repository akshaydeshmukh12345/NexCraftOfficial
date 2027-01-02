import { ProjectMedia } from "../components/CardMedia";
import HoverArrow from "../components/HoverArrow";
import { useSearchParams } from "react-router-dom";
import {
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
  Play,
} from "lucide-react";
import { refreshContent, useGetPortfolioQuery } from "../services/baseApi";
import CardSlider, { ResponsiveCards } from "./services/CardSlider";
import "./Portfolio.css";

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

const formatCategory = (category = "") => {
  return category
    ?.split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

export default function Portfolio() {
  const [params, setParams] = useSearchParams();

  const {
    data: projects = [],
    isLoading: loading,
    isError,
  } = useGetPortfolioQuery(undefined, refreshContent);

  const categories = ["All Projects", ...new Set(projects.map((item) => formatCategory(item.category)).filter(Boolean))];
  const activeCategory = formatCategory(params.get("category") || "") || "All Projects";

  // Backend currently does not provide portfolio statistics.
  const stats: PortfolioStats = {};

  const error = isError
    ? "Unable to load portfolio projects. Please try again later."
    : "";

  const filteredProjects = projects.filter((item) =>
    activeCategory === "All Projects" || formatCategory(item.category).toLowerCase() === activeCategory.toLowerCase()
  ).map((item) => ({ ...item, projectUrl: "/portfolio/" + encodeURIComponent(item.slug) }));

  const projectCards = filteredProjects.map((project) => (
    <a
      href={project.projectUrl}
      aria-label={`Open ${project.title}`}
      className="portfolio-project-card"
      key={project._id}
    >
      <div className="portfolio-project-image">
        <ProjectMedia project={project} />

        <span className="portfolio-project-category">
          {formatCategory(project.category)}
        </span>
      </div>

      <div className="portfolio-project-info">
        <div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>

        <span className="portfolio-project-link">
          <HoverArrow size={19} />
        </span>
      </div>

      {project.technologies?.length ? (
        <div className="portfolio-project-technologies">
          {project.technologies.map((technology) => (
            <span key={technology}>{technology}</span>
          ))}
        </div>
      ) : null}
    </a>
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
                Explore Projects <HoverArrow size={17} />
              </a>

              <a href="#portfolio-process" className="portfolio-secondary-btn">
                Our Approach <HoverArrow size={17} />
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
                onClick={() => setParams(category === "All Projects" ? {} : { category: category.toLowerCase().replaceAll(" ", "-") }, { state: { keepScroll: true } })}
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
          ) : filteredProjects.length > 1 ? (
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

          <ResponsiveCards grid="portfolio-process-grid" label="project process">
            {processSteps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="portfolio-process-card" key={step.number}>
                  <div className="portfolio-process-icon">
                    <Icon size={27} />
                  </div>


                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              );
            })}
          </ResponsiveCards>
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

          <ResponsiveCards grid="portfolio-impact-grid" label="project impact">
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
          </ResponsiveCards>
        </section>
      </div>
    </main>
  );
}
