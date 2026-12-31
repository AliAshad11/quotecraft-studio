export const dynamic = "force-static";

export default function sitemap() {
  return [
    {
      url: "https://quotecraft-studio.vercel.app/",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
