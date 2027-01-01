import HoverArrow from "./HoverArrow";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { CodeXml, Megaphone, CirclePlay, Palette } from "lucide-react";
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

const pageMenus = {
  about: {
    eyebrow: "GET TO KNOW US",
    heading: "A little more about NexCraft",
    description:
      "Discover the people, approach and ideas behind the work we create.",
    items: [
      {
        label: "Our Story",
        description: "Who we are and what drives us.",
        href: "/about#our-story",
      },
      {
        label: "Our Approach",
        description: "How we turn ideas into solutions.",
        href: "/about#our-approach",
      },
      {
        label: "Why NexCraft",
        description: "What makes our work different.",
        href: "/about#why-nexcraft",
      },
    ],
    footer: "Built around ideas. Driven by creativity.",
  },
  portfolio: {
    eyebrow: "OUR WORK",
    heading: "Ideas brought to life",
    description: "Explore the creative and digital work behind our projects.",
    items: [
      {
        label: "Web Development",
        description: "Websites and digital experiences.",
        href: "/portfolio?category=web-development",
      },
      {
        label: "Digital Marketing",
        description: "Marketing and brand campaigns.",
        href: "/portfolio?category=digital-marketing",
      },
      {
        label: "Video Editing",
        description: "Visual stories and video projects.",
        href: "/portfolio?category=video-editing",
      },
      {
        label: "Graphic Design",
        description: "Creative and brand design work.",
        href: "/portfolio?category=graphic-design",
      },
    ],
    footer: "Every project has a story.",
  },
  insights: {
    eyebrow: "IDEAS & PERSPECTIVES",
    heading: "Explore what we're thinking",
    description:
      "Discover perspectives, ideas and useful insights from our creative world.",
    items: [
      {
        label: "Latest Insights",
        description: "Read our latest articles and updates.",
        href: "/insights",
      },
      {
        label: "Web & Technology",
        description: "Ideas around digital experiences.",
        href: "/insights?category=technology",
      },
      {
        label: "Marketing & Growth",
        description: "Perspectives on digital growth.",
        href: "/insights?category=marketing",
      },
      {
        label: "Design & Creativity",
        description: "Creative thinking and design ideas.",
        href: "/insights?category=design",
      },
    ],
    footer: "Think. Create. Grow.",
  },
} as const;

type PageMenu = (typeof pageMenus)[keyof typeof pageMenus];
type DropdownId = keyof typeof pageMenus;

interface PageDropdownProps {
  menu: PageMenu;
  closeMenu: () => void;
}

function PageDropdown({ menu, closeMenu }: PageDropdownProps) {
  return (
    <div className="navbar-page-dropdown">
      <div className="navbar-page-dropdown__inner">
        <div className="navbar-page-dropdown__header">
          <span>{menu.eyebrow}</span>
          <h3>{menu.heading}</h3>
          <p>{menu.description}</p>
        </div>

        <div className="navbar-page-dropdown__links">
          {menu.items.map((item, index) => (
            <Link
              key={item.label}
              to={item.href}
              className="navbar-page-dropdown__link"
              onClick={closeMenu}
            >
              <span className="navbar-page-dropdown__number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="navbar-page-dropdown__info">
                <strong>{item.label}</strong>
                <small>{item.description}</small>
              </span>

              <span className="navbar-page-dropdown__arrow"><HoverArrow /></span>
            </Link>
          ))}
        </div>

        <div className="navbar-page-dropdown__footer">{menu.footer}</div>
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

  useEffect(() => {
    setMenuOpen(false);
    setServicesOpen(false);
    setActiveDropdown("");
  }, [location.pathname]);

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
                  location.pathname === "/about" ? "navbar__link--active" : ""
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

            <PageDropdown menu={pageMenus.about} closeMenu={closeMenu} />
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
            const menu = pageMenus[id];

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
                      location.pathname === link.href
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

                <PageDropdown menu={menu} closeMenu={closeMenu} />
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
