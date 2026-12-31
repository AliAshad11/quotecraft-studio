/** @type {import('next').NextConfig} */

// The primary deployment is Vercel (https://quotecraft-studio.vercel.app).
// When GITHUB_PAGES=true (set by .github/workflows/deploy-pages.yml), the app
// is built as a static export for the free GitHub Pages mirror at
// https://aliashad11.github.io/quotecraft-studio/ — hence the basePath.
// SEO canonical URLs always point at the Vercel domain, so Google treats
// Vercel as the primary version and the mirror never competes with it.
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig = {
  reactStrictMode: true,
  env: { NEXT_PUBLIC_STATIC_MIRROR: isGitHubPages ? "true" : "false" },
  ...(isGitHubPages ? {} : {
    async headers() {
      return [{ source: "/(.*)", headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ]}];
    },
  }),
  ...(isGitHubPages
    ? {
        output: "export",
        basePath: "/quotecraft-studio",
        assetPrefix: "/quotecraft-studio/",
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
