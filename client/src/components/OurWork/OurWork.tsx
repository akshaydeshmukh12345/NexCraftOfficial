import { ResponsiveCards } from "../../pages/services/CardSlider";
import { ProjectMedia } from "../CardMedia";
import HoverArrow from "../HoverArrow";
import "./OurWork.css";

import { refreshContent, useGetPortfolioQuery } from "../../services/baseApi";

function OurWork() {
  const { data: projects = [], isLoading, isError } = useGetPortfolioQuery(undefined, refreshContent);
  return (
    <section className="our-work" id="portfolio">
      <div className="our-work__container">
        <div className="our-work__header">
          <div className="our-work__heading-content">
            <span className="our-work__eyebrow">Selected Concepts</span>

            <h2 className="our-work__title">Our Work</h2>

            <p className="our-work__description">
              A glimpse into our creative thinking, ideas and visual
              explorations.
            </p>
          </div>

          <a href="/portfolio" className="our-work__view-all">
            View All Projects
            <span aria-hidden="true"><HoverArrow /></span>
          </a>
        </div>

        <ResponsiveCards grid="our-work__grid" label="featured projects">
          {!projects.length && <p>{isLoading ? "Loading projects..." : isError ? "Projects temporarily unavailable." : "No projects published yet."}</p>}
          {projects.slice(0, 3).map((project, index) => (
            <a
              href={`/portfolio/${encodeURIComponent(project.slug)}`}
              className="work-card"
              key={project._id}
              style={{ "--card-index": index } as React.CSSProperties}
            >
              <div className="work-card__image-wrapper">
                <ProjectMedia project={project} className="work-card__image" />
              </div>

              <div className="work-card__content">
                <span className="work-card__category">{project.category}</span>

                <h3 className="work-card__title">{project.title}</h3>

                <p className="work-card__description">{project.description}</p>

                <span className="work-card__notice">
                  {project.tagline || project.client}
                </span>
              </div>

              <span className="work-card__arrow" aria-hidden="true">
                <HoverArrow />
              </span>
            </a>
          ))}
        </ResponsiveCards>
      </div>
    </section>
  );
}

export default OurWork;
