import { useLayoutEffect, useRef } from "react";
import { ChevronRight, CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";
import HoverArrow from "../components/HoverArrow";
import { ResponsiveCards } from "./services/CardSlider";
import { principles } from "./principles";
import "./PrinciplePage.css";

type Principle = (typeof principles)[number];

export default function PrinciplePage({ principle }: { principle: Principle }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const { title, opening, ideas, practice, outcome } = principle;

  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [title]);

  return (
    <article className="about-page principle-page">
      <nav className="principle-crumbs" aria-label="Breadcrumb">
        <a href="/">Home</a><ChevronRight size={14} aria-hidden="true" />
        <a href="/about">About</a><ChevronRight size={14} aria-hidden="true" />
        <Link to="/#principles">Our Principles</Link><ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">{title}</span>
      </nav>

      <header className="about-card about-hero principle-hero">
        <div className="about-hero__content">
          <span className="about-eyebrow">OUR PRINCIPLES</span>
          <h1 ref={heading} tabIndex={-1}>{principle.heading[0]} <span>{principle.heading[1]}</span></h1>
          <p>{principle.intro}</p>
        </div>
        <aside className="principle-question">
          <span><principle.icon size={26} aria-hidden="true" />A question we ask</span>
          <p>{principle.question}</p>
        </aside>
      </header>

      <section className="principle-story">
        <h2>{opening.title}</h2>
        <div><p>{opening.body}</p><p>{opening.example}</p></div>
      </section>

      <div className="principle-ideas">
        {ideas.map(idea => (
          <section className="about-card" key={idea.title}>
            <div className="principle-card__icon"><idea.icon size={22} aria-hidden="true" /></div>
            <h2>{idea.title}</h2>
            <p>{idea.body}</p>
          </section>
        ))}
      </div>

      <section className="about-card principle-practice">
        <div>
          <span className="about-eyebrow"><practice.icon size={17} aria-hidden="true" /> In practice</span>
          <h2>How We Apply This at NexCraft</h2>
          <h3>{practice.title}</h3>
        </div>
        <ul>
          {practice.steps.map(([label, action]) => (
            <li key={label}>
              <CircleCheck size={19} aria-hidden="true" />
              <p><strong>{label}</strong>{action}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="principle-story">
        <h2>{outcome.title}</h2>
        <p>{outcome.body}</p>
      </section>

      <div className="about-card principle-close">
        <p>{principle.closing}</p>
        <a className="about-primary-button" href="/contact">
          Discuss your project <HoverArrow size={18} />
        </a>
      </div>

      <nav className="principle-explore" aria-label="Other principles">
        <h2>Explore our other principles</h2>
        <ResponsiveCards grid="principle-links" label="other principles">
          {principles.filter(item => item.path !== principle.path).map(item => (
            <Link className="about-card principle-next" to={item.path} key={item.path} aria-label={item.title}>
              <span className="principle-card__icon"><item.icon size={22} aria-hidden="true" /></span>
              <div><h3>{item.title}</h3><p>{item.description}</p></div>
              <HoverArrow size={20} />
            </Link>
          ))}
        </ResponsiveCards>
      </nav>
    </article>
  );
}
