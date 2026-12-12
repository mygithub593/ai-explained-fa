// Resolves the site's public URL for use in metadata, sitemap, and robots.
// Set NEXT_PUBLIC_SITE_URL in your deployment environment (e.g. https://yourdomain.com).
// On Vercel, VERCEL_PROJECT_PRODUCTION_URL is used automatically if NEXT_PUBLIC_SITE_URL is unset.

const DEV_URL = "http://localhost:3000";

const vercelProdUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const PRODUCTION_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? vercelProdUrl ?? DEV_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.NODE_ENV === "production" ? PRODUCTION_URL : DEV_URL);
