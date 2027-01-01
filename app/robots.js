import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

// API routes are disallowed. Auth/dashboard/admin pages are NOT disallowed
// here on purpose: crawlers must be able to fetch them to see their noindex
// meta tags, which is what actually keeps them out of search results.
// The sitemap always points at the primary Vercel deployment, including in
// the GitHub Pages static mirror.
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
