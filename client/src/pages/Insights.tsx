import CardMedia from "../components/CardMedia";
import HoverArrow from "../components/HoverArrow";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Code2,
  Layers3,
  Pencil,
  Megaphone,
  ChartNoAxesColumnIncreasing,
  Lightbulb,
  Clock3,
  CalendarDays,
  Mail,
  Search,
  BookOpen,
} from "lucide-react";

import { useParams, useSearchParams } from "react-router-dom";
import {
  refreshContent, useGetInsightQuery, useGetInsightsQuery, useSubscribeNewsletterMutation,
  type Insight,
} from "../services/baseApi";

import CardSlider from "./services/CardSlider";
import "./Insights.css";

const categoryIcons: Record<string, typeof Code2> = {
  Technology: Code2,
  Product: Layers3,
  Design: Pencil,
  Marketing: Megaphone,
  Business: ChartNoAxesColumnIncreasing,
  AI: Lightbulb,
};

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function Insights() {
  const { slug } = useParams();
  return slug ? <Article slug={slug} /> : <InsightList />;
}

// The editor can export a numbered section as a separate one-item list.
function formatArticle(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  const root = template.content;

  for (const paragraph of Array.from(root.children)) {
    if (!paragraph.matches("p") || !paragraph.querySelector("br")) continue;
    const lines: Node[][] = [[]];
    for (const node of paragraph.childNodes) {
      if (node.nodeName === "BR") lines.push([]);
      else lines[lines.length - 1].push(node);
    }
    const isHeading = (line: Node[]) =>
      /^(introduction|conclusion)$/i.test(line.map(node => node.textContent).join("").trim());
    if (lines.some(isHeading)) {
      paragraph.replaceWith(...lines.map(line => {
        const block = document.createElement(isHeading(line) ? "h2" : "p");
        block.append(...line);
        return block;
      }));
    }
  }

  const sections = Array.from(root.children).filter(list =>
    list.matches("ol:not([start]):not([reversed])") && list.children.length === 1 &&
    list.nextElementSibling?.matches("p") && list.firstElementChild?.matches("li:not([value])") &&
    !list.querySelector("ol, ul, p, h1, h2, h3, h4, h5, h6"));
  if (sections.length > 1) {
    sections.forEach((list, i) => {
      list.setAttribute("start", String(i + 1));
      list.classList.add("insights-numbered-heading");
      const item = list.firstElementChild!;
      const heading = document.createElement("h2");
      heading.append(...item.childNodes);
      item.append(heading);
    });
  }
  return template.innerHTML;
}

function Article({ slug }: { slug: string }) {
  const { currentData, error, isFetching } = useGetInsightQuery(slug, refreshContent);
  const article = error ? undefined : currentData?.data;
  const content = useMemo(() => formatArticle(article?.content ?? ""), [article?.content]);
  const missing = error && "status" in error && error.status === 404;

  return (
    <div className="insights-page">
      <div className="insights-container insights-detail">
        <a className="insights-read-link" href="/insights"><ArrowLeft size={16} />Back to Insights</a>
        {article ? (
          <article className="insights-story">
            <span className="insights-eyebrow">{article.category}</span>
            <h1>{article.title}</h1>
            <div className="insights-article-meta">
              <span>{article.author}</span>
              <span><CalendarDays size={15} />{formatDate(article.publishedAt)}</span>
              <span><Clock3 size={15} />{article.readTime} min read</span>
            </div>
            {article.image && <div className="insights-featured-image">
              <CardMedia src={article.image} title={article.title} loading="eager" />
            </div>}
            {/* Only server-sanitized article HTML is returned by the detail API. */}
            <div className="insights-article-body" dangerouslySetInnerHTML={{ __html: content }} />
          </article>
        ) : (
          <div className="insights-empty-state">
            <h2>{isFetching ? "Loading article..." : missing ? "404 - Article not found" : "Article temporarily unavailable"}</h2>
          </div>
        )}
      </div>
    </div>
  );
}

function InsightList() {
  const [params, setParams] = useSearchParams();
  const selected = params.get("category") || "";
  function setActiveCategory(category: string) {
    const next = new URLSearchParams(params);
    if (category) next.set("category", category);
    else next.delete("category");
    setParams(next, { preventScrollReset: true });
  }
  const { currentData, data, isFetching, isError } = useGetInsightsQuery({
    category: selected || undefined,
    search: params.get("search")?.trim() || undefined,
  }, refreshContent);
  const loading = isFetching && !currentData;
  const categories = data?.categories ?? [];
  const activeCategory = categories.find((name) => name.toLowerCase() === selected.toLowerCase()) || selected;
  const featuredInsight = currentData?.featuredInsight;
  const error = isError ? "Unable to load insights." : "";
  const [subscribe, { isLoading: subscribing }] = useSubscribeNewsletterMutation();
  const [email, setEmail] = useState("");
  const [subscriptionMessage, setSubscriptionMessage] = useState("");
  const [subscriptionError, setSubscriptionError] = useState(false);

  const articleLink = (article: Insight) => "/insights/" + encodeURIComponent(article.slug);
  const visibleInsights = (currentData?.insights ?? []).filter(
    (article) => article._id !== featuredInsight?._id,
  );

  const articleCards = visibleInsights.map((article) => (
    <article
      className="insights-article-card"
      key={article._id}
    >
      <a href={articleLink(article)} className="insights-card-image">
        <CardMedia src={article.image} fallback={article.thumbnail} title={article.title} />
      </a>

      <div className="insights-card-content">
        <span className="insights-card-category">{article.category}</span>

        <a href={articleLink(article)} className="insights-card-title">
          <h3>{article.title}</h3>
        </a>

        <p>{article.description}</p>

        <div className="insights-card-footer">
          <div className="insights-card-meta">
            <span>
              <Clock3 size={14} />
              {article.readTime ?? "—"} min read
            </span>

            <span>
              <CalendarDays size={14} />
              {formatDate(article.publishedAt)}
            </span>
          </div>

          <a
            href={articleLink(article)}
            className="insights-card-arrow"
            aria-label={`Read ${article.title}`}
          >
            <HoverArrow size={18} />
          </a>
        </div>
      </div>
    </article>
  ));

  async function handleSubscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSubscriptionMessage("");
    setSubscriptionError(false);

    if (!email.trim()) return;

    try {
      const result = await subscribe(email.trim()).unwrap();
      setSubscriptionError(false);
      setSubscriptionMessage(result.message || "Thank you for subscribing!");
      setEmail("");
    } catch (err) {
      setSubscriptionError(true);
      const response = err as { data?: { message?: string } };
      setSubscriptionMessage(response.data?.message || "Unable to subscribe right now.");
    }
  }

  return (
    <main className="insights-page">
      <div className="insights-container">
        {/* HERO */}

        <section className="insights-hero">
          <div className="insights-hero-content">
            <span className="insights-eyebrow">
              <span />
              OUR INSIGHTS
            </span>

            <h1>
              Ideas, Insights &<span> Perspectives.</span>
            </h1>

            <p>
              Thoughts, trends and practical insights on technology, design,
              marketing and digital growth.
            </p>

            <div className="insights-hero-actions">
              <a href="#insights-articles" className="insights-primary-btn">
                Explore Articles
                <HoverArrow size={17} />
              </a>

              <a href="#insights-newsletter" className="insights-secondary-btn">
                Subscribe
                <HoverArrow size={17} />
              </a>
            </div>
          </div>

          <div className="insights-hero-visual">
            <div className="insights-hero-glow" />
            <div className="insights-hero-orbit orbit-one" />
            <div className="insights-hero-orbit orbit-two" />

            <div className="insights-floating-icon floating-pencil">
              <Pencil size={27} />
            </div>

            <div className="insights-floating-icon floating-bulb">
              <Lightbulb size={28} />
            </div>

            <div className="insights-floating-icon floating-search">
              <Search size={27} />
            </div>

            <div className="insights-floating-icon floating-layers">
              <Layers3 size={28} />
            </div>

            <div className="insights-hero-browser">
              <div className="insights-browser-header">
                <span className="insights-browser-dot" />
                <strong>NexCraft Insights</strong>
              </div>

              <div className="insights-browser-body">
                <div className="insights-browser-image">
                  <div className="insights-browser-mountain" />
                </div>

                <div className="insights-browser-lines">
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>

              <div className="insights-browser-footer">
                <span />
                <span />
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED INSIGHT */}

        <section className="insights-featured-section">
          {loading ? (
            <div className="insights-featured-skeleton">
              <div className="insights-featured-skeleton-image" />
              <div className="insights-featured-skeleton-content">
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : featuredInsight ? (
            <>
              <div className="insights-featured-image">
                <CardMedia src={featuredInsight.image} fallback={featuredInsight.thumbnail} title={featuredInsight.title} loading="eager" />
              </div>

              <div className="insights-featured-content">
                <span className="insights-eyebrow featured-label">
                  <span />
                  FEATURED INSIGHT
                </span>

                <h2>{featuredInsight.title}</h2>

                <p>{featuredInsight.description}</p>

                <div className="insights-featured-bottom">
                  <a
                    href={articleLink(featuredInsight)}
                    className="insights-read-link"
                  >
                    Read Article
                    <HoverArrow size={17} />
                  </a>

                  <div className="insights-article-meta">
                    <span>
                      <Clock3 size={16} />
                      {featuredInsight.readTime ?? "—"} min read
                    </span>

                    <span>
                      <CalendarDays size={16} />
                      {formatDate(featuredInsight.publishedAt)}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="insights-featured-empty">
              <BookOpen size={30} />
              <h3>Featured insights coming soon</h3>
              <p>Published articles will appear here.</p>
            </div>
          )}
        </section>

        {/* CATEGORIES */}

        <section className="insights-category-section">
          <h2>
            Browse by <span>Category</span>
          </h2>

          <div className="insights-category-list">
            <button
              type="button"
              className={
                !activeCategory
                  ? "insights-category active"
                  : "insights-category"
              }
              onClick={() => setActiveCategory("")}
            >
              All Insights
            </button>

            {categories.map((category) => {
              const Icon = categoryIcons[category] ?? Layers3;

              return (
                <button
                  type="button"
                  key={category}
                  className={
                    activeCategory === category
                      ? "insights-category active"
                      : "insights-category"
                  }
                  onClick={() => setActiveCategory(category)}
                >
                  <Icon size={17} />
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* ARTICLES */}

        <section className="insights-articles-section" id="insights-articles">
          {loading ? (
            <CardSlider
              label="Loading insights"
              className="insights-articles-slider"
            >
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div className="insights-card-skeleton" key={item}>
                  <div />
                  <span />
                  <span />
                  <span />
                </div>
              ))}
            </CardSlider>
          ) : error ? (
            <div className="insights-empty-state">
              <BookOpen size={32} />
              <h3>Insights are temporarily unavailable</h3>
              <p>{error}</p>
            </div>
          ) : currentData?.insights.length ? (
            visibleInsights.length > 1 ? (
              <CardSlider
                key={activeCategory}
                label="Insights articles"
                className="insights-articles-slider"
              >
                {articleCards}
              </CardSlider>
            ) : (
              <div className="insights-articles-grid">{articleCards}</div>
            )
          ) : (
            <div className="insights-empty-state">
              <BookOpen size={32} />
              <h3>No articles found</h3>
              <p>There are currently no articles in this category.</p>
            </div>
          )}
        </section>

        {/* NEWSLETTER */}

        <section className="insights-newsletter" id="insights-newsletter">
          <div className="insights-newsletter-icon">
            <Mail size={31} />
          </div>

          <div className="insights-newsletter-content">
            <h2>Stay Updated with NexCraft</h2>
            <p>
              Get the latest insights, trends and updates delivered to your
              inbox.
            </p>
          </div>

          <form className="insights-newsletter-form" onSubmit={handleSubscribe}>
            <div className="insights-email-input">
              <Mail size={17} />

              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                aria-label="Email address"
              />
            </div>

            <button type="submit" disabled={subscribing}>
              {subscribing ? "Subscribing..." : "Subscribe"}
              {!subscribing && <HoverArrow size={17} />}
            </button>
          </form>

          {subscriptionMessage && (
            <p
              className={
                subscriptionError
                  ? "insights-subscription-message error"
                  : "insights-subscription-message success"
              }
            >
              {subscriptionMessage}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
