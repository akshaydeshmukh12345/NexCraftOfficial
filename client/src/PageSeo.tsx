import { useLayoutEffect, useMemo } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { baseApi } from "./services/baseApi";
import { articlePage, head, legalPage, pages, projectPage, servicePages, siteOrigin } from "./seo";

const origin = siteOrigin(import.meta.env.VITE_PUBLIC_SITE_URL || undefined);
const api = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

// Read existing subscriptions without fetching another copy of the CMS content.
export default function PageSeo() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  const article = matchPath("/insights/:slug", path)?.params.slug;
  const project = matchPath("/portfolio/:slug", path)?.params.slug;
  const service = useMemo(() => matchPath("/services/:slug/:topic?", path)?.params, [path]);
  const legal = path === "/privacy-policy" ? "/privacy" : path;
  const { getInsight, getPortfolioProject, getServices, getLegalPage } = baseApi.endpoints;
  const insight = getInsight.useQueryState(article || "", { skip: !article });
  const work = getPortfolioProject.useQueryState(project || "", { skip: !project });
  const services = getServices.useQueryState(undefined, { skip: !service });
  const policy = getLegalPage.useQueryState(legal === "/terms" ? "terms" : "privacy-policy", {
    skip: legal !== "/terms" && legal !== "/privacy",
  });

  useLayoutEffect(() => {
    let page = pages.find(item => item.path === path.toLowerCase());
    if (legal === "/terms" || legal === "/privacy") page = legalPage(legal, policy.currentData);
    if (article && insight.currentData && !insight.isError) page = articlePage(insight.currentData.data);
    if (project && work.currentData && !work.isError) page = projectPage(work.currentData);
    if (service) {
      const category = service.slug === "social-media-marketing" ? "digital-marketing"
        : service.slug === "graphic-designing" ? "graphic-design" : service.slug;
      const item = services.currentData?.find(s => s.slug === service.slug)
        || services.currentData?.find(s => s.category === category);
      if (item) {
        const [main, ...topics] = servicePages(item);
        page = service.topic ? topics.find(p => p.path.endsWith("/" + encodeURIComponent(service.topic!))) : main;
      }
    }
    const pending = (article && !insight.isError) || (project && !work.isError)
      || (service && !services.currentData && !services.isError);
    if (!page && pending && document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href === origin + path) return;
    const fallback = { path, private: true, title: pending ? "Loading" : "Page unavailable",
      description: "Explore NexCraft services, projects and insights." };
    document.head.querySelectorAll("[data-seo]").forEach(node => node.remove());
    document.head.insertAdjacentHTML("beforeend", head(page || fallback, origin, api, Boolean(import.meta.env.VITE_PUBLIC_SITE_URL) && location.origin === origin));
  }, [path, legal, article, project, service, policy.currentData, insight.currentData,
    insight.isError, work.currentData, work.isError, services.currentData, services.isError]);

  return null;
}
