import HoverArrow from "./HoverArrow";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CodeXml, Megaphone, CirclePlay, Palette, BookOpen, Compass, Sparkles } from "lucide-react";
import CardMedia, { ProjectMedia } from "./CardMedia";
import { principles } from "../pages/principles";
import { refreshContent, useGetInsightsQuery, useGetPortfolioQuery } from "../services/baseApi";
import "./Navbar.css";

const navigationLinks = [
  { label: "Home", href: "/", id: "home" },
  { label: "About", href: "/about", id: "about" },
  { label: "Portfolio", href: "/portfolio", id: "portfolio" },
  { label: "Insights", href: "/insights", id: "insights" },
  { label: "Contact", href: "/contact", id: "contact" },
] as const;

const serviceLinks = [
  {
    id: "web-development",
    number: "01",
    label: "Web Development",
    href: "/services/web-development",
    icon: CodeXml,
    subServices: [
      "Business Websites",
      "Web Applications",
      "E-commerce Websites",
      "Landing Pages",
      "Custom Dashboards",
      "UI/UX Implementation",
      "API & CMS Integration",
      "Website Maintenance",
    ],
  },
  {
    id: "digital-marketing",
    number: "02",
    label: "Digital Marketing",
    href: "/services/social-media-marketing",
    icon: Megaphone,
    subServices: [
      "Social Media Management",
      "Search Engine Optimization",
      "Local SEO",
      "Meta Advertising",
      "Google Advertising",
      "Content Strategy",
      "Creative Campaigns",
      "Analytics & Reporting",
    ],
  },
  {
    id: "video-editing",
    number: "03",
    label: "Video Editing",
    href: "/services/video-editing",
    icon: CirclePlay,
    subServices: [
      "Social Media Reels",
      "YouTube Video Editing",
      "Cinematic Editing",
      "Promotional Videos",
      "Motion Graphics",
      "Audio Editing",
      "Color Grading",
      "Subtitles & Captions",
    ],
  },
  {
    id: "graphic-design",
    number: "04",
    label: "Graphic Design",
    href: "/services/graphic-designing",
    icon: Palette,
    subServices: [
      "Logo Design",
      "Brand Identity",
      "Brand Guidelines",
      "Social Media Creatives",
      "Marketing Collateral",
      "Print Design",
      "Advertising Creatives",
      "Presentations & Typography",
    ],
  },
] as const;

const aboutLinks = [
  { label: "Our Story", icon: BookOpen, href: "/about#our-story",
    description: "Meet the creative and technical minds behind NexCraft." },
  { label: "Our Approach", icon: Compass, href: "/about#our-approach",
    description: "See how we connect strategy, design and development." },
  { label: "Why NexCraft", icon: Sparkles, href: "/about#why-nexcraft",
    description: "Explore the values that guide our decisions and partnerships." },
];

type DropdownId = "about" | "portfolio" | "insights";

function StudioDropdown({ portfolio = false, closeMenu }: { portfolio?: boolean; closeMenu: () => void }) {
  const { data, isError } = useGetPortfolioQuery(undefined, {
    skip: !portfolio, refetchOnMountOrArgChange: 60,
  });
  const projects = data?.filter(project => project.isPublished && project.slug).slice(0, 3);

  return (
    <div className="navbar-mega navbar-studio">
      <div className="navbar-mega__inner">
        <div className="navbar-mega__top">
          <div className="navbar-mega__heading">
            <span>{portfolio ? "OUR WORK" : "ABOUT NEXCRAFT"}</span>
            <h3>{portfolio ? "Featured projects" : "Inside the studio"}</h3>
          </div>
          <Link className="navbar-mega__all" to={portfolio ? "/portfolio" : "/about"} onClick={closeMenu}>
            {portfolio ? "View all projects" : "Explore NexCraft"} <HoverArrow />
          </Link>
        </div>
        <div className="navbar-studio__grid">
          {portfolio ? projects?.length ? projects.map(project => (
            <Link key={project._id} className="navbar-studio__card"
              to={"/portfolio/" + encodeURIComponent(project.slug)} onClick={closeMenu}>
              <div className="navbar-studio__media" aria-hidden="true"><ProjectMedia project={project} /></div>
              <div className="navbar-studio__details">
                <small>{project.category}</small>
                <strong>{project.title} <HoverArrow /></strong>
                <p>{project.tagline || project.description}</p>
              </div>
            </Link>
          )) : (
            <p role="status">{isError ? "Project previews are temporarily unavailable." :
              data ? "No projects published yet." : "Loading projects..."}</p>
          ) : aboutLinks.map(item => (
            <Link key={item.href} className="navbar-studio__card navbar-studio__details" to={item.href} onClick={closeMenu}>
              <span className="navbar-mega__icon"><item.icon size={22} aria-hidden="true" /></span>
              <strong>{item.label} <HoverArrow /></strong>
              <p>{item.description}</p>
            </Link>
          ))}
        </div>
        <div className="navbar-mega__footer">
          {portfolio ? <>
            <span>Curious about working together?</span>
            <Link to="/testimonials" onClick={closeMenu}>Read client reviews <HoverArrow /></Link>
          </> : <>
            <span>Our Principles</span>
            {principles.map(item => (
              <Link key={item.path} to={item.path} onClick={closeMenu}>{item.title} <HoverArrow /></Link>
            ))}
          </>}
        </div>
      </div>
    </div>
  );
}

function InsightsDropdown({ closeMenu }: { closeMenu: () => void }) {
  const { currentData, isError } = useGetInsightsQuery({ latest: true }, refreshContent);

  return (
    <div className="navbar-mega navbar-studio">
      <div className="navbar-mega__inner">
        <div className="navbar-mega__top">
          <div className="navbar-mega__heading">
            <span>IDEAS &amp; PERSPECTIVES</span>
            <h3>Latest insights</h3>
          </div>
          <Link className="navbar-mega__all" to="/insights" onClick={closeMenu}>
            View all insights <HoverArrow />
          </Link>
        </div>
        <div className="navbar-studio__grid">
          {currentData?.insights.length ? currentData.insights.map(article => (
            <Link key={article._id} className="navbar-studio__card"
              to={"/insights/" + encodeURIComponent(article.slug)} onClick={closeMenu}>
              <div className="navbar-studio__media" aria-hidden="true">
                <CardMedia src={article.image} fallback={article.thumbnail} title={article.title} />
              </div>
              <div className="navbar-studio__details">
                <small>{article.category}{article.readTime > 0 && <> &middot; {article.readTime} min read</>}</small>
                <strong>{article.title} <HoverArrow /></strong>
              </div>
            </Link>
          )) : (
            <p role="status">{isError ? "Article previews are temporarily unavailable." :
              currentData ? "No articles published yet." : "Loading articles..."}</p>
          )}
        </div>
        {!!currentData?.categories.length && (
          <div className="navbar-mega__footer">
            <span>Browse topics</span>
            {currentData.categories.map(category => (
              <Link key={category} to={"/insights?category=" + encodeURIComponent(category)} onClick={closeMenu}>
                {category}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);

  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const [menuPath, setMenuPath] = useState(location.pathname);
  if (menuPath !== location.pathname) {
    setMenuPath(location.pathname);
    setMenuOpen(false);
    setServicesOpen(false);
    setActiveDropdown("");
  }

  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
    setActiveDropdown("");
  };

  const isServicesActive =
    location.pathname === "/services" ||
    location.pathname.startsWith("/services/");

  const toggleDropdown = (id: DropdownId) => {
    setActiveDropdown((previous) => (previous === id ? "" : id));
  };

  return (
    <header className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}>
      <div className="navbar__inner">
        <Link
          to="/"
          className="navbar__logo"
          aria-label="NexCraft Home"
          onClick={closeMenu}
        >
          <img className="nexcraft-emblem" src="/nexcraft.png" alt="" width="40" height="40" />
          Nex<span>Craft</span>.
        </Link>

        <nav
          id="mobile-navigation"
          className={`navbar__nav ${menuOpen ? "navbar__nav--open" : ""}`}
          aria-label="Main navigation"
        >
          <Link
            to="/"
            className={`navbar__link ${
              location.pathname === "/" ? "navbar__link--active" : ""
            }`}
            onClick={closeMenu}
          >
            Home
          </Link>

          <div
            className={`navbar__item navbar__item--about ${
              activeDropdown === "about" ? "navbar__item--open" : ""
            }`}
          >
            <div className="navbar__item-trigger">
              <Link
                to="/about"
                className={`navbar__link ${
                  location.pathname === "/about" || location.pathname.startsWith("/about/") ? "navbar__link--active" : ""
                }`}
                onClick={closeMenu}
              >
                About
              </Link>

              <button
                type="button"
                className="navbar__item-toggle"
                aria-label="Toggle About menu"
                aria-expanded={activeDropdown === "about"}
                onClick={() => toggleDropdown("about")}
              >
                <span className="navbar__link-caret" />
              </button>
            </div>

            <StudioDropdown closeMenu={closeMenu} />
          </div>

          <div
            className={`navbar__services ${
              servicesOpen ? "navbar__services--open" : ""
            }`}
          >
            <div className="navbar__services-trigger">
              <Link
                to="/services"
                className={`navbar__link navbar__services-link ${
                  isServicesActive ? "navbar__link--active" : ""
                }`}
                onClick={closeMenu}
              >
                Services
              </Link>

              <button
                type="button"
                className="navbar__services-toggle"
                aria-label="Toggle services menu"
                aria-expanded={servicesOpen}
                aria-controls="navbar-services-dropdown"
                onClick={() => setServicesOpen((previous) => !previous)}
              >
                <span className="navbar__link-caret" />
              </button>
            </div>

            <div id="navbar-services-dropdown" className="navbar-mega">
              <div className="navbar-mega__inner">
                <div className="navbar-mega__top">
                  <div className="navbar-mega__heading">
                    <span>WHAT WE DO</span>
                    <h3>Explore our services</h3>
                  </div>

                  <Link
                    to="/services"
                    className="navbar-mega__all"
                    onClick={closeMenu}
                  >
                    View all services <span><HoverArrow /></span>
                  </Link>
                </div>

                <div className="navbar-mega__grid">
                  {serviceLinks.map((service) => (
                    <div className="navbar-mega__column" key={service.id}>
                      <Link
                        to={service.href}
                        className={`navbar-mega__service ${
                          location.pathname === service.href
                            ? "navbar-mega__service--active"
                            : ""
                        }`}
                        onClick={closeMenu}
                      >
                        <span className="navbar-mega__icon">
                          <service.icon size="1.8em" aria-hidden="true" />
                        </span>

                        <span className="navbar-mega__service-info">
                          <span className="navbar-mega__number">
                            {service.number}
                          </span>
                          <strong>{service.label}</strong>
                        </span>

                        <span className="navbar-mega__arrow"><HoverArrow /></span>
                      </Link>

                      <ul className="navbar-mega__sublist">
                        {service.subServices.map((subService) => (
                          <li key={subService}>
                            <Link to={service.href} onClick={closeMenu}>
                              <span className="navbar-mega__bullet" />
                              {subService}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="navbar-mega__footer">
                  <span>Creative. Technical. Strategic.</span>
                  <Link to="/contact" onClick={closeMenu}>
                    Start a project <span><HoverArrow /></span>
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {(["portfolio", "insights"] as const).map((id) => {
            const link = navigationLinks.find((item) => item.id === id);

            if (!link) return null;

            return (
              <div
                key={id}
                className={`navbar__item navbar__item--${id} ${
                  activeDropdown === id ? "navbar__item--open" : ""
                }`}
              >
                <div className="navbar__item-trigger">
                  <Link
                    to={link.href}
                    className={`navbar__link ${
                      location.pathname === link.href || location.pathname.startsWith(link.href + "/")
                        ? "navbar__link--active"
                        : ""
                    }`}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </Link>

                  <button
                    type="button"
                    className="navbar__item-toggle"
                    aria-label={`Toggle ${link.label} menu`}
                    aria-expanded={activeDropdown === id}
                    onClick={() => toggleDropdown(id)}
                  >
                    <span className="navbar__link-caret" />
                  </button>
                </div>

                {id === "portfolio" ? <StudioDropdown portfolio closeMenu={closeMenu} />
                  : <InsightsDropdown closeMenu={closeMenu} />}
              </div>
            );
          })}

          <Link
            to="/contact"
            className={`navbar__link ${
              location.pathname === "/contact" ? "navbar__link--active" : ""
            }`}
            onClick={closeMenu}
          >
            Contact
          </Link>
        </nav>

        <Link to="/contact" className="navbar__cta" onClick={closeMenu}>
          Let's Talk
          <span aria-hidden="true"><HoverArrow /></span>
        </Link>

        <button
          type="button"
          className={`navbar__toggle ${menuOpen ? "navbar__toggle--open" : ""}`}
          onClick={() => setMenuOpen((previous) => !previous)}
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
        >
          <span />
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
