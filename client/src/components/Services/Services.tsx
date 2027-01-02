import { ResponsiveCards } from "../../pages/services/CardSlider";
import "../ServiceVisual.css";
import "./Services.css";

import { refreshServices, servicePath, useGetServicesQuery } from "../../services/baseApi";

const artwork = {
  "web-development": "web",
  "digital-marketing": "marketing",
  "video-editing": "video",
  "graphic-design": "graphic",
};

const icons = { "web-development": "code", "digital-marketing": "marketing", "video-editing": "video", "graphic-design": "design" };

function ServiceIcon({ type }: { type: string }) {
  const commonProps = {
    width: 43,
    height: 43,
    viewBox: "0 0 48 48",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  return (
    <svg {...commonProps}>
      {type === "code" && (
        <>
          <path d="M15 13L5 24L15 35" />
          <path d="M33 13L43 24L33 35" />
          <path d="M28 9L20 39" />
        </>
      )}

      {type === "marketing" && (
        <>
          <path d="M7 21H15L35 11V37L15 27H7Z" />
          <path d="M15 27L19 39H26L22 30" />
          <path d="M39 18Q45 24 39 30" />
        </>
      )}

      {type === "video" && (
        <>
          <rect x="5" y="9" width="38" height="30" rx="8" />
          <path d="M20 17L31 24L20 31Z" />
        </>
      )}

      {type === "design" && (
        <>
          <path d="M8 34L12 25L31 6Q34 3 37 6L42 11Q45 14 42 17L23 36L14 40Z" />
          <path d="M27 10L38 21" />
          <path d="M12 25L23 36" />
        </>
      )}
    </svg>
  );
}

function Services() {
  const { data: services = [], isLoading, isError } = useGetServicesQuery(undefined, refreshServices);
  return (
    <section className="services" id="services">
      <div className="services__container">
        <div className="services__header">
          <span className="services__eyebrow">Our Expertise</span>

          <h2 className="services__title">Capabilities That Create Impact</h2>

          <p className="services__description">
            A focused set of creative and technical capabilities to bring your
            ideas to life.
          </p>
        </div>

        <ResponsiveCards grid="services__grid" label="services">
          {!services.length && <p>{isLoading ? "Loading services..." : isError ? "Services temporarily unavailable." : "No services available."}</p>}
          {services.map((service, index) => (
            <a
              href={servicePath(service)}
              className="service-card"
              key={service._id}
              style={{ "--card-index": index } as React.CSSProperties}
            >
              <div className="service-card__top">
                <img
                  className="service-category-art"
                  src={`/images/expertise-${artwork[service.category]}.png`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <div className="service-card__icon">
                  <ServiceIcon type={icons[service.category]} />
                </div>
              </div>

              <h3 className="service-card__title">{service.title}</h3>

              <p className="service-card__description">{service.description}</p>

              <div className="service-card__tags">
                {service.details.slice(0, 3).map((line) => line.split(" | ")[0]).map((tag) => (
                  <span className="service-card__tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </a>
          ))}
        </ResponsiveCards>
      </div>
    </section>
  );
}

export default Services;
