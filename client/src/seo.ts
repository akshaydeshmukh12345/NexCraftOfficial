import { principles } from "./pages/principles";
import { getTopics } from "./pages/services/serviceTopics";
import type { Insight, PortfolioProject, Service } from "./services/baseApi";

const brand = "NexCraftGlobal";
export const placeholder = "https://nexcraftglobal.com";

export function siteOrigin(value = placeholder) {
  const url = new URL(value);
  if (url.href !== url.origin + "/" || !/^https?:$/.test(url.protocol)) {
    throw new Error("VITE_PUBLIC_SITE_URL must be an HTTP(S) origin without a path.");
  }
  return url.origin;
}

export interface Page {
  path: string;
  title: string;
  description: string;
  image?: string;
  service?: string;
  article?: Insight;
  private?: boolean;
}

export const pages: Page[] = [
  { path: "/", title: "Website Development & Digital Marketing", description: "Planning a website in Bhopal or elsewhere in India? Explore NexCraft's web development, UI/UX design and digital marketing services for your business." },
  { path: "/about", title: "About Our Digital Product Studio", description: "Meet the thinking behind NexCraft and learn how design, engineering and strategy come together on projects for local and international audiences." },
  ...principles.map(({ path, title, description }) => ({ path, title: title + " | Our Principles", description })),
  { path: "/services", title: "Web Development, Design & Creative Services", description: "Explore custom web applications, graphic design, video editing and digital marketing. Find the right mix of creative and technical support for your project." },
  { path: "/portfolio", title: "Portfolio & Project Case Studies", description: "Explore selected NexCraft projects by industry, from the initial business challenge to the design decisions and technologies behind each solution." },
  { path: "/insights", title: "Insights on Web Development, Design & Marketing", description: "Read practical articles on choosing technology, designing digital products and building a marketing strategy for your business." },
  { path: "/contact", title: "Contact NexCraft | Discuss Your Project", description: "Looking for a web development company for your next project? Share your goals, budget and timeline with the NexCraft team." },
  { path: "/testimonials", title: "Client Testimonials & Experiences", description: "Read client feedback about working with NexCraft and learn how our team handles communication, creative collaboration and delivery." },
  { path: "/portal", title: "Client Portal", description: "Access your private NexCraft project workspace.", private: true },
];

export function servicePages(service: Service): Page[] {
  const path = "/services/" + encodeURIComponent(service.slug);
  const image = "/images/service-" + ({
    "web-development": "web", "digital-marketing": "social", "graphic-design": "graphic", "video-editing": "video",
  })[service.category] + ".webp";
  const description = service.category === "digital-marketing"
    ? "Explore digital marketing and SEO services for your business, from social media strategy and creative campaigns to search visibility."
    : service.category === "graphic-design"
      ? "Explore graphic designing for brand identities, social media and marketing materials, from typography and colour to campaign graphics."
      : service.description;
  return [
    { path, title: service.title, description, image, service: service.title },
    ...Array.from(getTopics(service), ([slug, topic]) => ({
      path: path + "/" + encodeURIComponent(slug), image,
      title: topic.title + " | " + service.title,
      service: topic.audience ? service.title : topic.title,
      description: topic.title + " - " + topic.intro,
    })),
  ];
}

export function articlePage(article: Insight): Page {
  return { path: "/insights/" + encodeURIComponent(article.slug), title: article.title,
    description: article.excerpt || "Read " + article.title + " in NexCraft Insights.", image: article.image, article };
}

export function projectPage(project: PortfolioProject): Page {
  return { path: "/portfolio/" + encodeURIComponent(project.slug), title: project.title + " | Portfolio",
    description: project.tagline || project.description || "Explore the " + project.title + " project from NexCraft.",
    image: project.heroImage || project.processImages?.[0] };
}

export function legalPage(path: string, data?: { published: boolean; title: string; intro: string }): Page {
  const title = path === "/terms" ? "Terms & Conditions" : "Privacy Policy";
  return { path, title: data?.published && data.title || title,
    description: data?.published && data.intro || "Read the NexCraft " + title + " and find out how to contact our team.",
    private: !data?.published };
}

export function escapeHtml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

export function head(page: Page, origin: string, api: string, indexable: boolean) {
  const url = origin + page.path;
  const title = page.title + " | " + brand;
  const text = page.description.replace(/\s+/g, " ").trim();
  const description = text.length > 165 ? text.slice(0, 162).replace(/\s+\S*$/, "") + "..." : text;
  const logo = origin + "/nexcraft.png";
  const source = page.image?.startsWith("/api/insights/images/") ? api + page.image.slice(4) : page.image;
  const image = source && URL.canParse(source, origin) && /^https?:$/.test(new URL(source, origin).protocol)
    ? new URL(source, origin).href : logo;
  const { article, service } = page;
  const org = { "@type": "Organization", "@id": origin + "/#organization", name: brand, alternateName: "NexCraft", url: origin + "/", logo };
  const graph: object[] = [org, { "@type": "WebSite", "@id": origin + "/#website", url: origin + "/", name: brand, publisher: { "@id": org["@id"] } }];
  if (service) graph.push({ "@type": "Service", name: service, url, description, provider: { "@id": org["@id"] } });
  if (article) graph.push({
    "@type": "Article", headline: article.title, url, mainEntityOfPage: url, description, image,
    datePublished: article.publishedAt || undefined, articleSection: article.category,
    publisher: { "@id": org["@id"] },
    author: article.author ? { "@type": /nexcraft/i.test(article.author) ? "Organization" : "Person", name: article.author } : undefined,
  });
  const meta: Record<string, string> = {
    description, robots: page.private || !indexable ? "noindex, follow" : "index, follow, max-image-preview:large",
    "og:type": article ? "article" : "website", "og:title": title, "og:description": description,
    "og:site_name": brand, "og:image": image, "og:image:alt": image === logo ? brand : page.title,
    "twitter:card": image === logo ? "summary" : "summary_large_image", "twitter:title": title,
    "twitter:description": description, "twitter:image": image, "twitter:image:alt": image === logo ? brand : page.title,
  };
  const tags = ['<title data-seo>' + escapeHtml(title) + '</title>'];
  if (!page.private) {
    meta["og:url"] = url;
    if (article?.publishedAt) meta["article:published_time"] = article.publishedAt;
    tags.push('<link data-seo rel="canonical" href="' + escapeHtml(url) + '">',
      '<script data-seo type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replaceAll("<", "\\u003c") + '</script>');
  }
  for (const [key, value] of Object.entries(meta)) {
    const attr = /^(og|article):/.test(key) ? "property" : "name";
    tags.push('<meta data-seo ' + attr + '="' + key + '" content="' + escapeHtml(value) + '">');
  }
  return tags.join("\n");
}
