import { useState } from "react";
import { topicSlug } from "../pages/services/serviceTopics";
import { ArrowUp, ChevronDown, Mail, Phone } from "lucide-react";
import { refreshContent, servicePath, useGetInsightsQuery, useGetServicesQuery, useSubscribeNewsletterMutation } from "../services/baseApi";
import HoverArrow from "./HoverArrow";
import { supportEmail, businessPhone } from "../contactDetails";
import "./Footer.css";

const exploreLinks = [
  { label: "About", href: "/about" },
  { label: "All Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Blog", href: "/insights" },
  { label: "FAQs", href: "/#faq" },
  { label: "Reviews", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

const socialLinks = [
  {
    name: "Instagram",
    href: "https://www.instagram.com/nexcraft.official?evlk=eXd0cTFmNHBkYnN0",
    viewBox: "0 0 24 24",
    path: "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/",
    viewBox: "0 0 448 512",
    path: "M100.28 448H7.4V148.9h92.88zM53.79 108.1C24.09 108.1 0 83.5 0 53.8a53.79 53.79 0 0 1 107.58 0c0 29.7-24.1 54.3-53.79 54.3zM447.9 448h-92.68V302.4c0-34.7-.7-79.2-48.29-79.2-48.29 0-55.69 37.7-55.69 76.7V448h-92.78V148.9h89.08v40.8h1.3c12.4-23.5 42.69-48.3 87.88-48.3 94 0 111.28 61.9 111.28 142.3V448z",
  },
  {
    name: "Facebook",
    href: "https://www.facebook.com/share/1NHnCyuTo7/",
    viewBox: "0 0 24 24",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
  {
    name: "X",
    href: "https://x.com/",
    viewBox: "0 0 24 24",
    path: "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z",
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@NexCraft.Official",
    viewBox: "0 0 24 24",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  },
];

function FooterNewsletter() {
  const [subscribe, { data, error, isLoading, reset }] = useSubscribeNewsletterMutation();
  const message = error && "data" in error ? (error.data as { message?: string })?.message : undefined;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) return;
    const form = event.currentTarget;
    const email = String(new FormData(form).get("email")).trim();
    const result = await subscribe(email);
    if (result.data) form.reset();
  }

  return (
    <section className="footer__newsletter" aria-labelledby="footer-newsletter-title">
      <div>
        <h3 id="footer-newsletter-title">Get Creative Insights in Your Inbox</h3>
        <p>Design tips, development ideas and a closer look at our latest work.</p>
      </div>
      <form onSubmit={handleSubmit} aria-label="Newsletter subscription">
        <div className="footer__signup">
          <input
            type="email"
            name="email"
            autoComplete="email"
            aria-label="Email address"
            placeholder="Your email address"
            required
            maxLength={254}
            pattern=".+@.+[.].+"
            title="Enter a valid email address, such as name@example.com"
            readOnly={isLoading}
            onChange={() => { if (data || error) reset(); }}
          />
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Subscribing…" : "Subscribe"}
          </button>
        </div>
        <p role="status" className="footer__feedback">
          {error ? message || "Unable to subscribe right now. Please try again." : data?.message}
        </p>
      </form>
    </section>
  );
}

function FooterBlog() {
  const { currentData, isError } = useGetInsightsQuery({ latest: true }, refreshContent);
  if (isError || !currentData?.insights.length) return null;

  return (
    <nav className="footer__column footer__blog" aria-label="Latest blog posts">
      <h3>From Our Blog</h3>
      <ul>
        {currentData.insights.map(article => (
          <li key={article._id}>
            <a href={"/insights/" + encodeURIComponent(article.slug)}>{article.title}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Footer() {
  const { data: services = [] } = useGetServicesQuery(undefined, refreshContent);
  const [openService, setOpenService] = useState<string | null>(null);
  return (
    <footer className="footer">
      <div className="footer__container">
        {/* CTA SECTION */}
        <section className="footer__cta">
          <div className="footer__cta-content">
            <span className="footer__eyebrow">
              LET'S CREATE SOMETHING MEANINGFUL
            </span>

            <h2>Have a Project in Mind?</h2>

            <p>
              Let’s bring your ideas to life with thoughtful design, creative
              thinking and the right technology.
            </p>
          </div>

          <a href="/contact" className="footer__cta-button">
            Let's Talk
            <span aria-hidden="true"><HoverArrow /></span>
          </a>
        </section>

        {/* FOOTER MAIN CONTENT */}
        <div className="footer__main">
          {/* BRAND */}
          <div className="footer__brand">
            <a href="/" className="footer__logo" aria-label="NexCraft home">
              <img className="nexcraft-emblem" src="/nexcraft.png" alt="" width="40" height="40" />
              Nex<span>Craft</span>.
            </a>

            <p>Building meaningful digital experiences for ambitious brands.</p>
            <address className="footer__contact">
              <a href={`mailto:${supportEmail}`}><Mail size={15} aria-hidden="true" />{supportEmail}</a>
              <a href={`tel:${businessPhone}`}><Phone size={15} aria-hidden="true" />{businessPhone}</a>
            </address>
            <FooterBlog />
          </div>

          {/* EXPLORE */}
          <div className="footer__column">
            <h3>Explore</h3>

            <ul>
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>

          {/* SERVICES */}
          <div className="footer__column">
            <h3>What We Do</h3>

            <ul>
              {services.map(service => {
                const path = servicePath(service);
                const skills = service.details.map(line => line.split(" | ")[0].trim()).filter(topicSlug).slice(0, 3);
                const open = openService === service.slug;
                const id = "footer-skills-" + service.slug;
                return (
                  <li key={service._id}>
                    <div className="footer__service-row">
                      <a href={path}>{service.title}</a>
                      {skills.length > 0 && (
                        <button type="button" aria-label={service.title + " skills"}
                          aria-expanded={open} aria-controls={id}
                          onClick={() => setOpenService(open ? null : service.slug)}>
                          <ChevronDown size={15} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    <ul id={id} className="footer__skills" hidden={!open}>
                      {skills.map(skill => (
                        <li key={skill}><a href={path + "/" + encodeURIComponent(topicSlug(skill))}>{skill}</a></li>
                      ))}
                    </ul>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* SOCIAL LINKS */}
          <div className="footer__column footer__social">
            <h3>Follow Our Journey</h3>

            <ul>
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                  >
                    <span className="footer__social-icon" aria-hidden="true">
                      <svg
                        viewBox={social.viewBox}
                        fill="currentColor"
                        focusable="false"
                      >
                        <path d={social.path} />
                      </svg>
                    </span>
                    <span>{social.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <FooterNewsletter />

        {/* FOOTER BOTTOM */}
        <div className="footer__bottom">
          <p>© {new Date().getFullYear()} NexCraft. All rights reserved.</p>

          <p>Designed with purpose. Built with creativity.</p>
          <button
            type="button"
            className="footer__top"
            aria-label="Back to top"
            title="Back to top"
            onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}
          >
            <ArrowUp size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
