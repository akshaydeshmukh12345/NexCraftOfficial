import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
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

import CardSlider from "./services/CardSlider";
import "./Insights.css";

type Insight = {
  _id?: string;
  id?: string;
  title: string;
  slug?: string;
  category: string;
  description: string;
  image?: string;
  thumbnail?: string;
  readTime?: number;
  publishedAt?: string;
  featured?: boolean;
  articleUrl?: string;
  content?: string;
  author?: string;
};

type InsightsResponse = {
  insights?: Insight[];
  featuredInsight?: Insight;
  categories?: string[];
};

const API_URL = import.meta.env.VITE_API_URL;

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
  const [insights, setInsights] = useState<Insight[]>([]);
  const [featuredInsight, setFeaturedInsight] = useState<Insight | null>(null);

  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState("All Insights");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState("");
  const [subscriptionError, setSubscriptionError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchInsights() {
      if (!API_URL) {
        setError("Insights API configuration is not available.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL.replace(/\/$/, "")}/insights`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load insights.");
        }

        const data: InsightsResponse = await response.json();

        const articleList = Array.isArray(data.insights) ? data.insights : [];

        setInsights(articleList);

        setFeaturedInsight(
          data.featuredInsight ??
            articleList.find((article) => article.featured) ??
            null,
        );

        const apiCategories = Array.isArray(data.categories)
          ? data.categories
          : [...new Set(articleList.map((article) => article.category))];

        setCategories(apiCategories);
        setError("");
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading insights.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchInsights();

    return () => controller.abort();
  }, []);

  const filteredInsights = useMemo(() => {
    if (activeCategory === "All Insights") return insights;

    return insights.filter(
      (article) =>
        article.category.toLowerCase() === activeCategory.toLowerCase(),
    );
  }, [insights, activeCategory]);

  const articleLink = (article: Insight) =>
    article.articleUrl || "/insights#insights-articles";

  const visibleInsights = useMemo(
    () =>
      filteredInsights.filter(
        (article) =>
          !(
            (article._id && article._id === featuredInsight?._id) ||
            (article.id && article.id === featuredInsight?.id)
          ),
      ),
    [filteredInsights, featuredInsight],
  );

  const articleCards = visibleInsights.map((article) => (
    <article
      className="insights-article-card"
      key={article._id ?? article.id ?? article.slug}
    >
      <a href={articleLink(article)} className="insights-card-image">
        {article.image || article.thumbnail ? (
          <img
            src={article.image || article.thumbnail}
            alt={article.title}
            loading="lazy"
          />
        ) : (
          <div className="insights-image-placeholder">
            <BookOpen size={35} />
          </div>
        )}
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
            <ArrowUpRight size={18} />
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

    if (!API_URL) {
      setSubscriptionError(true);
      setSubscriptionMessage("Newsletter API configuration is unavailable.");
      return;
    }

    try {
      setSubscribing(true);

      const response = await fetch(
        `${API_URL.replace(/\/$/, "")}/newsletter/subscribe`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: email.trim() }),
        },
      );

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result.message || "Subscription failed.");
      }

      setSubscriptionError(false);
      setSubscriptionMessage(result.message || "Thank you for subscribing!");
      setEmail("");
    } catch (err) {
      setSubscriptionError(true);
      setSubscriptionMessage(
        err instanceof Error ? err.message : "Unable to subscribe right now.",
      );
    } finally {
      setSubscribing(false);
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
                <ArrowUpRight size={17} />
              </a>

              <a href="#insights-newsletter" className="insights-secondary-btn">
                Subscribe
                <ArrowUpRight size={17} />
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
                {featuredInsight.image || featuredInsight.thumbnail ? (
                  <img
                    src={featuredInsight.image || featuredInsight.thumbnail}
                    alt={featuredInsight.title}
                  />
                ) : (
                  <div className="insights-image-placeholder">
                    <BookOpen size={42} />
                  </div>
                )}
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
                    <ArrowUpRight size={17} />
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
                activeCategory === "All Insights"
                  ? "insights-category active"
                  : "insights-category"
              }
              onClick={() => setActiveCategory("All Insights")}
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
          ) : filteredInsights.length > 0 ? (
            visibleInsights.length > 4 ? (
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
              {!subscribing && <ArrowUpRight size={17} />}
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
