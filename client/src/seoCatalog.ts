import { articlePage, escapeHtml, legalPage, pages, projectPage, servicePages, type Page } from "./seo";
import type { Insight, PortfolioProject, Service } from "./services/baseApi";

async function read(api: string, endpoint: string) {
  const response = await fetch(api + endpoint, { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(endpoint + " returned " + response.status);
  return response.json();
}

async function collect<T>(api: string, endpoint: string): Promise<T[]> {
  const items: T[] = [];
  let last = 1;
  for (let page = 1; page <= last; page++) {
    const result = await read(api, endpoint + "?limit=100&page=" + page);
    const rows = result.insights ?? result.data;
    if (!Array.isArray(rows)) throw new Error("Unexpected collection at " + endpoint);
    items.push(...rows.filter(row => row.isPublished !== false && row.published !== false));
    last = result.pages ?? 1;
  }
  return items;
}

export async function catalog(api: string) {
  const result = new Map(pages.map(page => [page.path, page]));
  if (api) {
    const [services, projects, insights, privacy, terms] = await Promise.all([
      collect<Service>(api, "/services"), collect<PortfolioProject>(api, "/portfolio"),
      collect<Insight>(api, "/insights"), read(api, "/privacy-policy"), read(api, "/terms"),
    ]);
    for (const page of [...services.flatMap(servicePages), ...projects.map(projectPage),
      ...insights.map(articlePage), legalPage("/privacy", privacy.data), legalPage("/terms", terms.data)]) {
      if (page.path.split("/").slice(1).some(part => !part || part === "." || part === "..")) continue;
      result.set(page.path, page);
    }
  }
  return [...result.values()];
}

export function sitemap(items: Page[], origin: string) {
  const urls = items.filter(page => !page.private).map(page =>
    "<url><loc>" + escapeHtml(origin + page.path) + "</loc></url>");
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + urls.join("\n") + "\n</urlset>\n";
}

export { head, siteOrigin } from "./seo";
