export const dynamic = "force-static";

const BASE = "https://quotecraft-studio.vercel.app";
export default function sitemap() {
  const pages = [
    ["", 1, "weekly"], ["/pricing", 0.9, "monthly"], ["/about", 0.7, "monthly"],
    ["/contact", 0.6, "monthly"], ["/signup", 0.6, "monthly"],
    ["/privacy", 0.3, "yearly"], ["/terms", 0.3, "yearly"], ["/refund-policy", 0.3, "yearly"],
  ];
  return pages.map(([path, priority, changeFrequency]) => ({
    url: `${BASE}${path}`, lastModified: new Date(), changeFrequency, priority,
  }));
}
