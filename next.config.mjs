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
