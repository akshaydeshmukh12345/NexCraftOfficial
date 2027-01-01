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

interface PrivacyPolicy {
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

interface Review { _id: string; name: string; title: string; company: string; content: string; rating: number }
interface FAQ { _id: string; question: string; answer: string; category?: string }
interface Submission { name: string; email: string; phone: string; company: string; message: string; service: string; privacyConsent: boolean }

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

type InsightSummary = Insight & { description: string; thumbnail: string };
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

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: publicQuery,
  refetchOnFocus: true,
  refetchOnReconnect: true,
  refetchOnMountOrArgChange: true,

  tagTypes: ["Insights", "Portfolio", "Services", "Testimonials", "FAQs", "Privacy"],

  endpoints: (builder) => ({
    getInsights: builder.query<InsightsResponse, { category?: string; search?: string }>({
      async queryFn(filters, _api, _options, fetchPage) {
        // The slider consumes one collection and has no page controls.
        const request = (page: number) => fetchPage({
          url: "/insights", params: { ...filters, page, limit: 100 },
        });
        const first = await request(1);
        if (first.error) return { error: first.error };
        const result = first.data as InsightsResponse;
        for (let page = 2; page <= result.pages; page++) {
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
    getPrivacy: builder.query<PrivacyPolicy, void>({
      query: () => "/privacy-policy",
      transformResponse: (response: { data: PrivacyPolicy }) => response.data,
      providesTags: ["Privacy"],
    }),
    submitContact: builder.mutation<{ message: string }, Submission>({
      query: ({ name, email, phone, company, message, service, privacyConsent }) => ({
        url: service ? "/enquiries" : "/contact",
        method: "POST",
        body: service
          ? { clientName: name, email, phone, company, projectDescription: message, selectedServices: [service], privacyConsent }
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
  useGetPortfolioQuery, useGetPortfolioProjectQuery, useGetInsightsQuery, useGetInsightQuery, useSubscribeNewsletterMutation,
  useGetServicesQuery, useGetTestimonialsQuery, useGetFaqsQuery, useGetPrivacyQuery, useSubmitContactMutation,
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
