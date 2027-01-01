import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ChevronRight, Layers, PackageCheck, Sparkles, Workflow } from "lucide-react";
import HoverArrow from "../../components/HoverArrow";
import { AudienceIllustration, DetailIcon } from "../../components/ServiceVisual";
import { servicePath, type Service } from "../../services/baseApi";
import TopicArtwork from "./TopicArtwork";
import { profiles, type ServiceProfile } from "./serviceProfiles";
import { audienceCopy, deliverablesByCategory, expertiseByCategory, offerings, topicSlug } from "./serviceTopics";
import "./ServiceTopicPage.css";

type Topic = { title: string; intro: string; audience: boolean; tags: string[] };

function getTopics(service: Service) {
  const { category } = service;
  const topics = new Map<string, Topic>();
  for (const [lines, audience] of [[service.details, false], [service.suitableFor, true]] as const) {
    for (const line of lines) {
      const [title, description, tags] = line.split(" | ").map(part => part.trim());
      const fallback = audience ? audienceCopy[category][title] : offerings.get(title)?.[1];
      topics.set(topicSlug(title), {
        title, audience, intro: description || fallback || service.description,
        tags: tags?.split(",").map(tag => tag.trim()).filter(Boolean) ?? [],
      });
    }
  }
  for (const item of [...expertiseByCategory[category], ...deliverablesByCategory[category]]) {
    const slug = topicSlug(item.title);
    if (!topics.has(slug)) topics.set(slug, { title: item.title, intro: item.description, audience: false, tags: [] });
  }
  return topics;
}

// A newly published CMS item can still show its supplied copy and category context.
function newTopicProfile(service: Service, topic: Topic): ServiceProfile {
  const skills = expertiseByCategory[service.category];
  return {
    overview: service.overview || service.description,
    benefit: service.description,
    features: topic.tags.length ? topic.tags : skills.map(item => item.title),
    workflow: [`Define the goals for ${topic.title}`, "Review a first version together", "Check the agreed formats and hand over files"],
    deliverables: deliverablesByCategory[service.category].slice(0, 3).map(item => item.title),
    tools: skills.flatMap(item => item.skills).slice(0, 4),
    related: [],
  };
}

function TopicVisual({ topic, service }: { topic: Topic; service: Service }) {
  const { title, audience } = topic;
  if (audience) return <AudienceIllustration title={title} category={service.category} />;
  if (offerings.has(title)) return <TopicArtwork title={title} design={service.category === "graphic-design"} />;
  const profile = Object.hasOwn(profiles[service.category], title) ? profiles[service.category][title] : undefined;
  const reference = profile?.related[0] || service.details[0]?.split(" | ")[0] || "";
  return (
    <div className="topic-study">
      <TopicArtwork title={reference} design={service.category === "graphic-design"} />
      {profile?.related[1] && <TopicArtwork title={profile.related[1]} design={service.category === "graphic-design"} />}
      <div><DetailIcon title={title} /><strong>{profile?.deliverables[0] || title}</strong></div>
    </div>
  );
}

export default function ServiceTopicPage({ service, slug }: { service: Service; slug: string }) {
  const topics = getTopics(service);
  const topic = topics.get(slug);
  const heading = useRef<HTMLHeadingElement>(null);
  const categoryPath = servicePath(service);
  const pageTitle = topic?.title || "Service not found";

  useLayoutEffect(() => {
    const previous = document.title;
    document.title = `${pageTitle} | ${service.title} | NexCraft`;
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({ preventScroll: true });
    return () => { document.title = previous; };
  }, [pageTitle, service.title]);

  if (!topic) return (
    <article className="topic-page">
      <h1 ref={heading} tabIndex={-1}>Service not found</h1>
      <Link to={categoryPath}>Explore {service.title}</Link>
      <Link to="/services">Back to Services</Link>
    </article>
  );

  const profile = Object.hasOwn(profiles[service.category], topic.title)
    ? profiles[service.category][topic.title] : newTopicProfile(service, topic);
  const related = [...new Set([...profile.related.map(topicSlug), ...topics.keys()])]
    .filter(key => key !== slug && topics.has(key)).slice(0, 2);
  return (
    <article className="topic-page">
      <meta name="description" content={topic.intro} />
      <nav className="topic-crumbs" aria-label="Breadcrumb">
        <a href="/services">Services</a><ChevronRight size={14} />
        <a href={categoryPath}>{service.title}</a><ChevronRight size={14} />
        <span aria-current="page">{topic.title}</span>
      </nav>
      <header className="topic-panel topic-hero">
        <div>
          <span className="topic-kicker"><Sparkles size={16} />{service.title}</span>
          <h1 ref={heading} tabIndex={-1}>{topic.title}</h1>
          <p>{topic.intro}</p>
          <a className="topic-cta" href="/contact">Discuss your project <HoverArrow size={18} /></a>
        </div>
        <figure role="img" aria-label={profile.features.join(", ")}>
          <TopicVisual topic={topic} service={service} />
          <figcaption>{profile.features[0]}</figcaption>
        </figure>
      </header>
      <section className="topic-panel topic-summary">
        <div>
          <h2>Service overview</h2>
          <p>{profile.overview}</p>
          <h3>Business benefits</h3>
          <p>{profile.benefit}</p>
        </div>
        <div>
          <h2>Key capabilities</h2>
          <ul className="topic-list">{profile.features.map(feature =>
            <li key={feature}><CheckCircle2 size={18} />{feature}</li>)}</ul>
          <h3>Tools &amp; technologies</h3>
          <ul className="topic-tools">{profile.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
        </div>
      </section>
      <div className="topic-pair">
        <section className="topic-panel">
          <h2><Workflow size={22} />How we work</h2>
          <ol className="topic-list">{profile.workflow.map(step =>
            <li key={step}><ChevronRight size={18} />{step}</li>)}</ol>
        </section>
        <section className="topic-panel">
          <h2><PackageCheck size={22} />Expected deliverables</h2>
          <ul className="topic-list">{profile.deliverables.map(item =>
            <li key={item}><CheckCircle2 size={18} />{item}</li>)}</ul>
        </section>
      </div>
      <section className="topic-panel">
        <h2><Layers size={22} />Related services</h2>
        <div className="topic-pair">
          {related.map(key => {
            const item = topics.get(key)!;
            return (
              <Link className="topic-related" key={key} to={categoryPath + "/" + key} aria-label={item.title}>
                <TopicVisual topic={item} service={service} />
                <div><h3>{item.title}</h3><p>{item.intro}</p></div>
                <HoverArrow size={20} />
              </Link>
            );
          })}
        </div>
      </section>
      <footer className="topic-actions">
        <a href="/services"><ArrowLeft size={18} />Back to Services</a>
        <a className="topic-cta" href="/contact">Contact NexCraft <HoverArrow size={18} /></a>
      </footer>
    </article>
  );
}
