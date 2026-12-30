// Centralized URL configuration for the admin console.
//
// Reads API_BASE_URL from VITE_API_BASE_URL and PUBLIC_SITE_URL from
// VITE_PUBLIC_SITE_URL. In production, missing values throw clear
// configuration errors. In development, localhost fallbacks are used.
//
// This module is the single source of truth for all URLs in the admin
// app. Import from here instead of reading import.meta.env directly.

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL;
const rawPublicSiteUrl = import.meta.env.VITE_PUBLIC_SITE_URL;

if (import.meta.env.PROD && (!rawApiBaseUrl || rawApiBaseUrl.trim() === "")) {
  throw new Error(
    "Missing VITE_API_BASE_URL in production. Set it in your Vercel environment variables.",
  );
}

if (import.meta.env.PROD && (!rawPublicSiteUrl || rawPublicSiteUrl.trim() === "")) {
  throw new Error(
    "Missing VITE_PUBLIC_SITE_URL in production. Set it in your Vercel environment variables.",
  );
}

export const API_BASE_URL = (rawApiBaseUrl || "http://localhost:5000").replace(
  /\/$/,
  "",
);

export const PUBLIC_SITE_URL = (
  rawPublicSiteUrl || "http://localhost:5173"
).replace(/\/$/, "");
