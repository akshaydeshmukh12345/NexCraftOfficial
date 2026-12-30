import "./OurWork.css";

const projects = [
  {
    number: "01",
    category: "WEB DEVELOPMENT",
    title: "Digital Experience Study",
    description:
      "An exploration of modern digital experiences, thoughtful interfaces and functional design.",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Digital dashboard displayed on a laptop",
  },
  {
    number: "02",
    category: "GRAPHIC DESIGNING",
    title: "Visual Identity Study",
    description:
      "An exploration of visual identity, creative direction and consistent brand communication.",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Creative graphic design workspace",
  },
  {
    number: "03",
    category: "VIDEO EDITING",
    title: "Motion Story Study",
    description:
      "An exploration of visual storytelling through editing, motion and creative production.",
    image:
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1000&q=85",
    imageAlt: "Video editing workstation",
  },
];

function OurWork() {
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
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div className="our-work__grid">
          {projects.map((project, index) => (
            <article
              className="work-card"
              key={project.number}
              style={{ "--card-index": index } as React.CSSProperties}
            >
              <div className="work-card__image-wrapper">
                <img
                  className="work-card__image"
                  src={project.image}
                  alt={project.imageAlt}
                  loading="lazy"
                />

                <span className="work-card__number">{project.number}</span>
              </div>

              <div className="work-card__content">
                <span className="work-card__category">{project.category}</span>

                <h3 className="work-card__title">{project.title}</h3>

                <p className="work-card__description">{project.description}</p>

                <span className="work-card__notice">
                  Illustrative Concept · Not a Client Project
                </span>
              </div>

              <span className="work-card__arrow" aria-hidden="true">
                ↗
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OurWork;
