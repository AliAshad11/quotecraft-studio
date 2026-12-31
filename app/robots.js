export const dynamic = "force-static";

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: "https://quotecraft-studio.vercel.app/sitemap.xml",
    host: "https://quotecraft-studio.vercel.app",
  };
}
