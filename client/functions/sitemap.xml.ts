import { catalog, siteOrigin, sitemap } from "../src/seoCatalog";

// Cloudflare Pages can refresh discovery between static site builds.
type Context = {
  env: { VITE_API_URL?: string; VITE_PUBLIC_SITE_URL?: string };
  next: () => Promise<Response>;
};

export async function onRequestGet({ env, next }: Context) {
  if (!env.VITE_API_URL || !env.VITE_PUBLIC_SITE_URL) return next();
  try {
    const items = await catalog(env.VITE_API_URL.replace(/\/$/, ""));
    return new Response(sitemap(items, siteOrigin(env.VITE_PUBLIC_SITE_URL)), {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    // Serve the last successful build instead of a partial list on API outages.
    return next();
  }
}
