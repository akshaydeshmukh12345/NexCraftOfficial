import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface PortfolioProject {
  _id: string;
  title: string;
  slug: string;
  category: string;
  client?: string;
  tagline?: string;
  liveUrl?: string;
  description?: string;
  goals?: string[];
  targetAudience?: string;
  timeline?: string;
  technologies?: string[];
  services?: unknown[];
  heroImage?: string;
  processImages?: string[];
  caseStudy?: string;
  isPublished: boolean;
  order?: number;
}

export interface Service {
  _id: string;
  slug: string;
  category: "web-development" | "digital-marketing" | "video-editing" | "graphic-design";
  title: string;
  shortTitle?: string;
  description: string;
  overview?: string;
  details: string[];
  suitableFor: string[];
  visualLabel?: string;
}

interface LegalPage {
  published: boolean;
  title: string;
  kicker: string;
  intro: string;
  lastUpdated: string;
  sections: { heading: string; body: string }[];
  contactTitle: string;
  contactBody: string;
  contactEmail: string;
}

export interface Review {
  _id: string;
  name: string;
  title?: string;
  company?: string;
  photoUrl?: string;
  rating?: number | null;
  ratingConfirmed?: boolean;
  content: string;
  isPublished: boolean;
  project?: { category?: string } | null;
}
interface FAQ { _id: string; question: string; answer: string; category?: string }
interface Submission {
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  service: string;
  privacyConsent: boolean;
  projectType: string;
  budget: string;
  timeline: string;
  preferredContactMethod: string;
  referenceUrls: string[];
}

export const servicePath = (service: Service) => "/services/" + encodeURIComponent(service.slug);

export interface Insight {
  _id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  image: string;
  readTime: number;
  publishedAt: string;
  author: string;
  tags: string[];
}

export type InsightSummary = Insight & { description: string; thumbnail: string };
interface InsightsResponse {
  insights: InsightSummary[];
  featuredInsight: InsightSummary | null;
  categories: string[];
  pages: number;
}

const apiUrl = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

export function insightImage(url: string) {
  return url?.startsWith("/api/insights/images/") ? apiUrl + url.slice(4) : url;
}

const publicQuery = fetchBaseQuery({ baseUrl: apiUrl });

// Existing grids and sliders consume the entire ordered collection.
function collection<T>(url: string) {
  return async (_arg: void, api: Parameters<typeof publicQuery>[1]) => {
    const rows: T[] = [];
    let pages = 1;
    for (let page = 1; page <= pages; page++) {
      const response = await publicQuery({ url, params: { page, limit: 100 } }, api, {});
      if (response.error) return { error: response.error };
      const result = response.data as { data: T[]; pages?: number };
      rows.push(...result.data);
      pages = result.pages ?? 1;
    }
    return { data: rows };
  };
}

export interface PortalProject {
  name: string;
  service: string;
  stage: string;
  status: string;
  progress: number;
  startDate: string;
  dueDate: string;
}

const portalKey = "nexcraft.portal";
export const hasPortalSession = () => !!sessionStorage.getItem(portalKey);
const portalHeaders = () => ({ Authorization: "Bearer " + sessionStorage.getItem(portalKey) });

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: publicQuery,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  refetchOnMountOrArgChange: true,

  tagTypes: ["Insights", "Portfolio", "Services", "Testimonials", "FAQs", "Privacy"],

  endpoints: (builder) => ({
    portalLogin: builder.mutation<void, string>({
      async queryFn(code, _api, _options, fetch) {
        const result = await fetch({ url: "/portal/login", method: "POST", body: { code } });
        if (result.error) return { error: result.error };
        sessionStorage.setItem(portalKey, (result.data as { token: string }).token);
        return { data: undefined };
      },
    }),
    portalProject: builder.query<PortalProject, void>({
      keepUnusedDataFor: 0,
      async queryFn(_arg, _api, _options, fetch) {
        const token = sessionStorage.getItem(portalKey);
        const result = await fetch({ url: "/portal/project", headers: portalHeaders(), cache: "no-store" });
        if (result.error) {
          if (result.error.status === 401 && token === sessionStorage.getItem(portalKey)) {
            sessionStorage.removeItem(portalKey);
          }
          return { error: result.error };
        }
        return { data: (result.data as { data: PortalProject }).data };
      },
    }),
    portalLogout: builder.mutation<void, void>({
      async queryFn(_arg, _api, _options, fetch) {
        const headers = portalHeaders();
        sessionStorage.removeItem(portalKey);
        const result = await fetch({ url: "/portal/logout", method: "POST", headers });
        return result.error ? { error: result.error } : { data: undefined };
      },
    }),
    getInsights: builder.query<InsightsResponse, { category?: string; search?: string; latest?: boolean }>({
      async queryFn({ latest, ...filters }, _api, _options, fetchPage) {
        // The slider consumes one collection and has no page controls.
        const request = (page: number) => fetchPage({
          url: "/insights", params: latest ? { page, limit: 3, sort: "latest" } : { ...filters, page, limit: 100 },
        });
        const first = await request(1);
        if (first.error) return { error: first.error };
        const result = first.data as InsightsResponse;
        for (let page = 2; !latest && page <= result.pages; page++) {
          const next = await request(page);
          if (next.error) return { error: next.error };
          result.insights.push(...(next.data as InsightsResponse).insights);
        }
        return { data: result };
      },
      providesTags: ["Insights"],
      keepUnusedDataFor: 0,
    }),
    getInsight: builder.query<{ data: Insight & { content: string } }, string>({
      query: (slug) => "/insights/" + encodeURIComponent(slug),
      providesTags: ["Insights"],
      keepUnusedDataFor: 0,
    }),
    subscribeNewsletter: builder.mutation<{ message: string; sent: boolean }, string>({
      query: (email) => ({ url: "/newsletter/subscribe", method: "POST", body: { email } }),
    }),
    getPortfolio: builder.query<PortfolioProject[], void>({
      queryFn: collection<PortfolioProject>("/portfolio"),
      providesTags: ["Portfolio"],
    }),
    getPortfolioProject: builder.query<PortfolioProject, string>({
      query: (slug) => "/portfolio/" + encodeURIComponent(slug),
      transformResponse: (response: { data: PortfolioProject }) => response.data,
      providesTags: ["Portfolio"],
      keepUnusedDataFor: 0,
    }),
    getServices: builder.query<Service[], void>({
      queryFn: collection<Service>("/services"),
      providesTags: ["Services"],
    }),
    getTestimonials: builder.query<Review[], void>({
      queryFn: collection<Review>("/testimonials"),
      providesTags: ["Testimonials"],
    }),
    getFaqs: builder.query<FAQ[], void>({
      queryFn: collection<FAQ>("/faqs"),
      providesTags: ["FAQs"],
    }),
    getLegalPage: builder.query<LegalPage, "privacy-policy" | "terms">({
      query: page => "/" + page,
      transformResponse: (response: { data: LegalPage }) => response.data,
      providesTags: ["Privacy"],
    }),
    submitContact: builder.mutation<{ message: string }, Submission>({
      query: ({ name, email, phone, company, message, service, privacyConsent, ...details }) => ({
        url: privacyConsent ? "/enquiries" : "/contact",
        method: "POST",
        body: privacyConsent
          ? { clientName: name, email, phone, company, projectDescription: message,
              selectedServices: service ? [service] : [], privacyConsent, ...details }
          : { name, email, phone, company, message, subject: "General enquiry" },
      }),
    }),
  }),
});

// The console runs on a separate origin. Refresh active subscriptions even
// when the website stays open while an editor publishes in another window.
export const refreshContent = { pollingInterval: 60000, skipPollingIfUnfocused: true };
export const refreshServices = { ...refreshContent, pollingInterval: 10000 };
export const {
  usePortalLoginMutation, usePortalProjectQuery, usePortalLogoutMutation,
  useGetPortfolioQuery, useGetPortfolioProjectQuery, useGetInsightsQuery, useGetInsightQuery, useSubscribeNewsletterMutation,
  useGetServicesQuery, useGetTestimonialsQuery, useGetFaqsQuery, useGetLegalPageQuery, useSubmitContactMutation,
} = baseApi;

export function useServiceContent(service: Service) {
  const { data = [], isLoading, isError } = useGetFaqsQuery(undefined, refreshContent);
  const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, "-");
  const categories = [service.category, service.slug, service.title, service.shortTitle || "", "general"].map(normalize);
  const faqs = data.filter((faq) => !faq.category || categories.includes(normalize(faq.category)))
    .map((faq) => ({ ...faq, tags: faq.category ? [faq.category] : [] }));
  const audience = service.suitableFor.map((line) => {
    const [title, description = ""] = line.split(" | ");
    return { title, description };
  });
  return { audience, faqs, isLoading, isError };
}
