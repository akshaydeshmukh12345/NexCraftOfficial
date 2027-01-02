import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, runnerImport, type Plugin } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";

interface Catalog {
  siteOrigin(value?: string): string;
  catalog(api: string): Promise<{ path: string }[]>;
  sitemap(items: { path: string }[], origin: string): string;
  head(page: { path: string }, origin: string, api: string, indexable: boolean): string;
}

function seo(env: Record<string, string>): Plugin {
  const localApi = "http://localhost:5000/api";
  const api = (env.VITE_API_URL || "").replace(/\/$/, "");
  const load = async () => {
    const { module } = await runnerImport<Catalog>("./src/seoCatalog.ts", { configFile: false });
    const origin = module.siteOrigin(env.VITE_PUBLIC_SITE_URL || undefined);
    const robots = "User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: " + origin + "/sitemap.xml\n";
    return { ...module, origin, robots };
  };
  return {
    name: "nexcraft-seo",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.url !== "/robots.txt" && req.url !== "/sitemap.xml") return next();
        const seo = await load();
        if (req.url === "/robots.txt") {
          res.setHeader("Content-Type", "text/plain");
          res.end(seo.robots);
          return;
        }
        const items = await seo.catalog(new URL(api || "/api", localApi).href)
          .catch(() => seo.catalog(""));
        res.setHeader("Content-Type", "application/xml");
        res.end(seo.sitemap(items, seo.origin));
      });
    },
    async writeBundle(options) {
      const out = options.dir!;
      const seo = await load();
      const online = /^https?:\/\//.test(api);
      // Never put the development proxy's origin in the generated tags.
      const items = await seo.catalog(online ? api : localApi).catch(error => {
        if (online) throw error;
        this.warn("Local CMS unavailable. Generating static SEO pages only.");
        return seo.catalog("");
      });
      const html = await readFile(join(out, "index.html"), "utf8");
      await writeFile(join(out, "robots.txt"), seo.robots);
      await writeFile(join(out, "sitemap.xml"), seo.sitemap(items, seo.origin));
      for (const page of items) {
        const file = join(out, page.path === "/" ? "index.html" : page.path.slice(1) + ".html");
        await mkdir(dirname(file), { recursive: true });
        const tags = seo.head(page, seo.origin, api || "/api", Boolean(env.VITE_PUBLIC_SITE_URL));
        await writeFile(file, html.replace(/<title data-seo.*?<\/title>/, () => tags));
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), seo(loadEnv(mode, process.cwd(), "VITE_"))],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
}));
