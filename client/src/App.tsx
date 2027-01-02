import PageSeo from "./PageSeo";
import usePageScroll from "./usePageScroll";
import { supportEmail } from "./contactDetails";
import ClientPortal from "./pages/ClientPortal";
import { CalendarDays, FileText, PenLine, Fingerprint, List, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { ProjectMedia } from "./components/CardMedia";
import { lazy, Suspense, useEffect } from "react";
import { refreshContent, useGetPortfolioProjectQuery, useGetLegalPageQuery, useGetServicesQuery, insightImage } from "./services/baseApi";
import { Routes, Route, useParams } from "react-router-dom";

import Navbar from "./components/Navbar";
import LogoIntro from "./components/LogoIntro/LogoIntro";
import HoverArrow from "./components/HoverArrow";
import Hero from "./components/Hero/Hero";
import Services from "./components/Services/Services";
import OurWork from "./components/OurWork/OurWork";
import OurPrinciples from "./components/OurPrinciples/OurPrinciples";
import OurApproach from "./components/OurApproach/OurApproach";
import Testimonials from "./components/Testimonials/Testimonials";
import FAQ from "./components/FAQ/FAQ";
import Footer from "./components/Footer";

import About from "./pages/About";
import PrinciplePage from "./pages/PrinciplePage";
import { principles } from "./pages/principles";
import ServicesPage from "./pages/business/ServicesPage";
import Portfolio from "./pages/Portfolio";
import Insights, { LatestInsights } from "./pages/Insights";
import Contact from "./pages/Contact";
import TestimonialsPage from "./pages/TestimonialsPage";

// Individual service detail pages
import WebDevelopment from "./pages/services/WebDevelopment";
import SocialMediaMarketing from "./pages/services/SocialMediaMarketing";
import VideoEditing from "./pages/services/VideoEditing";
import GraphicDesigning from "./pages/services/GraphicDesigning";

import "./App.css";

function HomePage() {
  return (
    <main className="home-page">
      <Navbar />

      <section className="home-hero-card">
        <Hero />
      </section>

      <Services />
      <OurWork />
      <OurPrinciples />
      <OurApproach />
      <Testimonials />
      <LatestInsights />
      <FAQ />
      <Footer />
    </main>
  );
}

function AboutPage({ children = <About /> }: { children?: React.ReactNode }) {
  return (
    <main className="home-page">
      <Navbar />
      {children}
      <Footer />
    </main>
  );
}

function ServiceOverviewPage() {
  return (
    <main className="home-page">
      <Navbar />
      <ServicesPage />
      <Footer />
    </main>
  );
}

function PortfolioPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Portfolio />
      <Footer />
    </main>
  );
}

function InsightsPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Insights />
      <Footer />
    </main>
  );
}

function ContactPage() {
  return (
    <main className="home-page">
      <Navbar />
      <Contact />
      <Footer />
    </main>
  );
}

function ContentPage({ children }: { children: React.ReactNode }) {
  return (
    <main className="home-page">
      <Navbar />
      <div className="insights-page">
        <article className="insights-container">{children}</article>
      </div>
      <Footer />
    </main>
  );
}

// Public guidance only. Unpublished editor copy never reaches the client.
const termsGuide = {
  kicker: "PROJECT GUIDE",
  title: "Terms & Conditions",
  lastUpdated: "",
  intro: "Our standard terms are not currently published. For a specific project, ask our team for the written proposal or agreement. This guide explains what to check before work begins.",
  sections: [
    { heading: "Planning a project", body: "Tell us what you want to build, who will use it and what success looks like. A reference link, budget range and preferred launch date can help us understand your priorities." },
    { heading: "Scope and deliverables", body: "Check which pages, designs, videos or campaigns the proposal includes. Ask which formats, source files and account access you will receive at handover." },
    { heading: "Fees and timelines", body: "Confirm the estimate, payment milestones and delivery dates in writing. Ask about recurring costs such as hosting, domain renewals, software licences and ad spend." },
    { heading: "Feedback and changes", body: "Agree on a point of contact for approvals. Before requesting additional work, check the included revisions and ask how a change would affect timing and cost." },
    { heading: "Content and access", body: "Share only materials you have permission to use. Keep passwords and private customer records out of enquiry forms. Ask our team how to share project access securely." },
    { heading: "After delivery", body: "Check who will manage updates, technical support and third-party subscriptions. For cancellations or refunds, refer to the written terms for your project or contact us for clarification." },
  ],
  contactTitle: "Questions about your project?",
  contactBody: "Include your project name or proposal reference so we can identify the relevant terms.",
  contactEmail: supportEmail,
};

function LegalPage({ terms = false }: { terms?: boolean }) {
  const { currentData, isLoading, isError, refetch } = useGetLegalPageQuery(terms ? "terms" : "privacy-policy", refreshContent);
  const data = currentData?.published ? currentData : terms && currentData ? termsGuide : null;
  if (!data) return <ContentPage>
    <header className="about-card privacy-card" role="status">
      <h1>{terms ? "Terms & Conditions" : "Privacy Policy"}</h1>
      <p>{isLoading ? "Loading page..." : isError ? "This page is temporarily unavailable." : "No policy published yet."}</p>
      {isError && <button className="about-primary-button" onClick={refetch}>Try again</button>}
    </header>
  </ContentPage>;

  const MainIcon = terms ? FileText : ShieldCheck;
  const DetailIcon = terms ? PenLine : Fingerprint;
  // The editor stores plain text. Group consecutive bullet lines without interpreting HTML.
  function policyText(value: string) {
    const blocks: { list: boolean; lines: string[] }[] = [];
    for (const line of value.split(/\r?\n/)) {
      const bullet = line.match(/^\s*[-*+\u2022]\s+(.+)$/u);
      const previous = blocks.at(-1);
      if (bullet && previous?.list) previous.lines.push(bullet[1]);
      else blocks.push({ list: !!bullet, lines: [bullet?.[1] ?? line] });
    }
    return blocks.map(({ list, lines }, index) => list
      ? <ul key={index}>{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
      : lines[0].trim() && <p key={index}>{lines[0]}</p>);
  }

  const hasContact = data.contactTitle || data.contactBody || data.contactEmail;
  const contents = <nav aria-label="Policy sections">
    {data.sections.map(({ heading }, i) => (
      <a key={i} href={"#policy-" + (i + 1)}>
        <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{heading}
      </a>
    ))}
    {hasContact && <a href="#privacy-contact"><Mail size={16} />{data.contactTitle || data.contactEmail || "Contact"}</a>}
  </nav>;

  return <main className="home-page">
    <Navbar />
    <article className="insights-page privacy-page">
      <header className="insights-hero privacy-hero">
        <div className="insights-hero-content">
          {data.kicker && <span className="insights-eyebrow"><LockKeyhole size={14} />{data.kicker}</span>}
          <h1>{data.title}</h1>
          {data.lastUpdated && <div className="privacy-date"><CalendarDays size={16} />{data.lastUpdated}</div>}
          {data.intro && <div className="privacy-copy">{policyText(data.intro)}</div>}
        </div>
        <div className="privacy-seal" aria-hidden="true">
          <MainIcon size={88} strokeWidth={1.5} />
          <LockKeyhole size={48} />
          <DetailIcon size={54} />
        </div>
      </header>
      <div className="privacy-layout">
        <aside className="about-card privacy-index">
          <h2><List size={19} />On this page</h2>
          {contents}
          <details><summary>On this page</summary>{contents}</details>
        </aside>
        <div className="privacy-sections">
          {data.sections.map((section, i) => (
            <section key={i} id={"policy-" + (i + 1)} tabIndex={-1} className="about-card privacy-card">
              <h2><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{section.heading}</h2>
              <div className="privacy-copy">{policyText(section.body)}</div>
            </section>
          ))}
          {hasContact && <section id="privacy-contact" tabIndex={-1} className="about-card privacy-card privacy-contact">
            {data.contactTitle && <h2><Mail size={25} />{data.contactTitle}</h2>}
            {data.contactEmail && <a className="insights-primary-btn" href={"mailto:" + data.contactEmail}>
              <span>{data.contactEmail}</span><HoverArrow size={17} />
            </a>}
            {data.contactBody && <div className="privacy-copy">{policyText(data.contactBody)}</div>}
            {terms && <a className="insights-read-link" href="/contact">Contact NexCraft <HoverArrow /></a>}
          </section>}
        </div>
      </div>
    </article>
    <Footer />
  </main>;
}

function CaseStudy({ text }: { text: string }) {
  const blocks = text.trim().split(/\r?\n\s*\r?\n|\r?\n(?=#{1,6}\s)/);
  return blocks.map((block, index) => {
    const lines = block.trim().split(/\r?\n/);
    const heading = lines[0].match(/^#{1,6}\s+(.+)/);
    if (heading) lines.shift();
    const list = lines.length > 0 && lines.every(line => /^\s*[-*+]\s+/.test(line));
    return <div key={index}>
      {heading && <h2>{heading[1]}</h2>}
      {list ? <ul>{lines.map((line, i) => <li key={i}>{line.replace(/^\s*[-*+]\s+/, "")}</li>)}</ul>
        : lines.length > 0 && <p>{lines.join("\n")}</p>}
    </div>;
  });
}

function PortfolioDetail() {
  const { slug } = useParams();
  const { currentData, error, isFetching } = useGetPortfolioProjectQuery(slug || "", refreshContent);
  const project = error ? undefined : currentData;
  const missing = error && "status" in error && error.status === 404;
  const title = project?.title.match(/^(.+?)\s+([–—-])\s+(.+)$/);
  const hasStory = project?.description || project?.caseStudy?.trim();
  const liveUrl = project?.liveUrl?.trim();
  const showLiveSite = liveUrl && /^https?:\/\/[^/?#@\\\s]+(?:[/?#][^\\\s]*)?$/i.test(liveUrl) && URL.canParse(liveUrl);
  const hasFacts = project?.client || project?.timeline || project?.targetAudience || project?.technologies?.length || project?.goals?.length;
  const back = <a className="portfolio-secondary-btn" href="/portfolio"><HoverArrow direction="left" /> Back to Portfolio</a>;
  return <main className="home-page">
    <Navbar />
    <article className="portfolio-page project-detail">
      {project ? <>
        <header className="portfolio-hero">
          <div className="portfolio-hero-content">
            <span className="portfolio-eyebrow"><span className="portfolio-eyebrow-line" />{project.category || "Case study"}</span>
            <h1>{title ? <>{title[1]} {title[2]} <span>{title[3]}</span></> : project.title}</h1>
            {project.tagline && <p className="portfolio-hero-description">{project.tagline}</p>}
            <div className="portfolio-hero-actions">
              {hasStory && <a className="portfolio-primary-btn" href="#project-overview">Explore Project <HoverArrow direction="down" /></a>}
              {showLiveSite && (
                <a className="portfolio-secondary-btn" href={liveUrl} target="_blank" rel="noopener noreferrer">
                  Visit Live Website <HoverArrow />
                </a>
              )}
              {back}
            </div>
          </div>
          <ProjectMedia project={project} loading="eager" />
        </header>
        <div className="project-detail-body" id="project-overview">
          {hasStory && <section>
            <span className="portfolio-eyebrow"><span className="portfolio-eyebrow-line" />Case study</span>
            {project.description && <><h2>Project <span>Overview</span></h2><p>{project.description}</p></>}
            {project.caseStudy?.trim() && <CaseStudy text={project.caseStudy} />}
          </section>}
          {hasFacts && <aside>
            <span className="portfolio-eyebrow"><span className="portfolio-eyebrow-line" />Project details</span>
            {project.client && <><h3>Client</h3><p>{project.client}</p></>}
            {project.timeline && <><h3>Timeline</h3><p>{project.timeline}</p></>}
            {project.targetAudience && <><h3>Audience</h3><p>{project.targetAudience}</p></>}
            {!!project.technologies?.length && <><h3>Technologies</h3><ul className="project-tools">
              {project.technologies.map((tool, i) => <li key={i}>{tool}</li>)}
            </ul></>}
            {!!project.goals?.length && <><h3>Project goals</h3><ul>
              {project.goals.map((goal, i) => <li key={i}>{goal}</li>)}
            </ul></>}
          </aside>}
        </div>
        {project.processImages?.map((url, i) => <img key={url} loading="lazy" src={insightImage(url)} alt={`${project.title} – process ${i + 1}`} />)}
      </> : <section className="project-status">
        <h1>{isFetching ? "Loading project…" : missing ? "Project not found" : "Project temporarily unavailable"}</h1>
        {back}
      </section>}
    </article>
    <Footer />
  </main>;
}

const ServiceTopicPage = lazy(() => import("./pages/services/ServiceTopicPage"));

const templates = {
  "web-development": WebDevelopment,
  "digital-marketing": SocialMediaMarketing,
  "video-editing": VideoEditing,
  "graphic-design": GraphicDesigning,
};

function ServiceDetail() {
  const { slug, topic } = useParams();
  const { data = [], isLoading, isError } = useGetServicesQuery(undefined, refreshContent);
  // Preserve the fixed category links used by the existing navigation.
  const category = slug === "social-media-marketing" ? "digital-marketing"
    : slug === "graphic-designing" ? "graphic-design" : slug;
  const service = data.find((item) => item.slug === slug) || data.find((item) => item.category === category);
  if (!service) return <ContentPage>
    <p>{isLoading ? "Loading service..." : isError ? "Service temporarily unavailable." : "Service unavailable."}</p>
    <a href="/services">View available services</a>
  </ContentPage>;
  const Template = templates[service.category];
  return <main className="home-page">
    <Navbar />
    {topic ? (
      <Suspense fallback={<p role="status">Loading service...</p>}>
        <ServiceTopicPage key={topic} service={service} slug={topic} />
      </Suspense>
    ) : <Template service={service} />}
    <Footer />
  </main>;
}

// Observe once per element, including cards inserted after an API request or route change.
const revealTargets = [
  ".service-card", ".work-card", ".principle-card", ".approach-step", ".approach-point",
  ".testimonial-highlight", ".testimonials__intro", ".faq-item", ".faq__intro", ".footer__cta",
  ".about-mini-card", ".about-purpose-card", ".about-capability-card", ".about-visual--story",
  ".services-card", ".services-project-card", ".services-process-card", ".services-outcome-item",
  ".portfolio-project-card", ".portfolio-process-card", ".portfolio-impact-card",
  ".insights-article-card", ".insights-featured-content", ".insights-featured-image", ".insights-newsletter",
  ".contact-option-card", ".contact-process-card", ".contact-form-card", ".our-approach__image",
  ".nxc-card-slider__track > article", ".service-topic-link", '[class^="nxc-"][class$="__process-card"]',
  'article[class^="nxc-"][class*="__card"]', ".home-page section h2",
].join(",");

function useScrollReveals() {
  useEffect(() => {
    const root = document.getElementById("root");
    if (!root || !window.IntersectionObserver || !Element.prototype.animate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revealed = new WeakSet<Element>();
    const running = new Set<Animation>();
    const observer = new IntersectionObserver((entries) => {
      const groups = new Map<Element | null, number>();
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        revealed.add(target);
        if (reduced.matches || target.matches(":focus-within")) continue;

        const heading = target.tagName === "H2";
        const parent = target.parentElement;
        const index = groups.get(parent) ?? 0;
        groups.set(parent, index + 1);
        const animation = target.animate(
          [
            { opacity: 0, translate: heading ? "0 14px" : "0 28px", scale: heading ? 1 : 0.964 },
            { opacity: 1, translate: "0 0", scale: 1 },
          ],
          {
            duration: heading ? 520 : 660,
            delay: Math.min(index, 4) * 65,
            easing: "cubic-bezier(.19, 1, .32, 1)",
            fill: "backwards",
          },
        );
        running.add(animation);
        animation.onfinish = animation.oncancel = () => running.delete(animation);
      }
    }, { rootMargin: "0px 0px 24px" });

    function observe(element: Element) {
      if (!revealed.has(element)) observer.observe(element);
    }
    function scan(node: Node) {
      if (!(node instanceof Element)) return;
      if (node.matches(revealTargets)) observe(node);
      node.querySelectorAll(revealTargets).forEach(observe);
    }
    scan(root);
    const updates = new MutationObserver((records) => {
      for (const record of records) {
        record.removedNodes.forEach((node) => {
          if (!(node instanceof Element) || node.isConnected) return;
          observer.unobserve(node);
          node.querySelectorAll(revealTargets).forEach((child) => observer.unobserve(child));
        });
        record.addedNodes.forEach(scan);
      }
    });
    updates.observe(root, { childList: true, subtree: true });
    const stop = () => running.forEach((animation) => animation.cancel());
    reduced.addEventListener("change", stop);
    return () => {
      updates.disconnect();
      observer.disconnect();
      reduced.removeEventListener("change", stop);
      stop();
    };
  }, []);
}

function App() {
  usePageScroll();
  useScrollReveals();
  return (
    <>
      <PageSeo />
      <LogoIntro />
      <Routes>
      {/* Existing routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      {principles.map(principle => (
        <Route key={principle.path} path={principle.path} element={
          <AboutPage><PrinciplePage principle={principle} /></AboutPage>
        } />
      ))}
      <Route path="/services" element={<ServiceOverviewPage />} />
      <Route path="/portfolio" element={<PortfolioPage />} />
      <Route path="/insights" element={<InsightsPage />} />
      <Route path="/insights/:slug" element={<InsightsPage />} />
      <Route path="/testimonials" element={<AboutPage><TestimonialsPage /></AboutPage>} />
      <Route path="/contact" element={<ContactPage />} />

      <Route path="/services/:slug" element={<ServiceDetail />} />
      <Route path="/services/:slug/:topic" element={<ServiceDetail />} />
      <Route path="/portfolio/:slug" element={<PortfolioDetail />} />
      <Route path="/portal" element={<ContentPage><ClientPortal /></ContentPage>} />
      <Route path="/privacy" element={<LegalPage />} />
      <Route path="/privacy-policy" element={<LegalPage />} />
      <Route path="/terms" element={<LegalPage terms />} />
      <Route path="*" element={<ContentPage>
        <div className="insights-story">
          <span className="insights-eyebrow">404</span>
          <h1>Page not found</h1>
          <p>This link may be outdated. You can head home or explore our services.</p>
          <div className="contact-hero-actions">
            <a className="about-primary-button" href="/">Back to home <HoverArrow /></a>
            <a className="insights-read-link" href="/services">Explore services <HoverArrow /></a>
          </div>
        </div>
      </ContentPage>} />
      </Routes>
    </>
  );
}

export default App;
