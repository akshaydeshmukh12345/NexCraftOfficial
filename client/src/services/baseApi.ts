import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface PortfolioProject {
  _id: string;
  title: string;
  slug: string;
  category: string;
  client?: string;
  tagline?: string;
  description?: string;
  goals?: string[];
  targetAudience?: string;
  timeline?: string;
  budget?: string;
  technologies?: string[];
  services?: unknown[];
  heroImage?: string;
  processImages?: string[];
  caseStudy?: string;
  isPublished: boolean;
  order?: number;
}

export interface PortfolioResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: PortfolioProject[];
}

export const baseApi = createApi({
  reducerPath: "api",

  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || "/api",
  }),

  tagTypes: ["Insights", "Portfolio", "Services", "Testimonials", "FAQs"],

  endpoints: (builder) => ({
    getPortfolio: builder.query<PortfolioResponse, void>({
      query: () => "/portfolio",
      providesTags: ["Portfolio"],
    }),
  }),
});

export const { useGetPortfolioQuery } = baseApi;
