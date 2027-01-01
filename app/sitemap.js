import { GUIDES, guidePath } from "@/lib/guides";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

// Public, indexable routes only. Auth, dashboard, admin and API routes are
// deliberately excluded (auth/dashboard/admin also send noindex). Guide
// entries come from lib/guides.js so new guides appear automatically.
// lastModified uses real content dates, not build time.
export default function sitemap() {
  const pages = [
    ["", "2027-01-01", 1, "weekly"],
    ["/pricing", "2027-01-01", 0.9, "monthly"],
    ["/guides", "2027-01-01", 0.8, "monthly"],
    ...GUIDES.map((guide) => [
      guidePath(guide),
      guide.datePublished,
      0.8,
      "monthly",
    ]),
    ["/about", "2027-01-01", 0.7, "monthly"],
    ["/contact", "2027-01-01", 0.6, "monthly"],
    ["/privacy", "2027-01-01", 0.3, "yearly"],
    ["/terms", "2027-01-01", 0.3, "yearly"],
    ["/refund-policy", "2027-01-01", 0.3, "yearly"],
  ];
  return pages.map(([path, lastModified, priority, changeFrequency]) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(lastModified),
    changeFrequency,
    priority,
  }));
}
