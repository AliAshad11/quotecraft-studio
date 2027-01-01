// Shared SEO helpers. Every public page builds its metadata through
// pageMetadata() so title, description, canonical, Open Graph and Twitter
// tags are always unique to that page (never inherited homepage values).
// Canonical/OG URLs resolve against metadataBase in app/layout.js, which
// always points at the Vercel deployment — including in the GitHub Pages
// static mirror, so the mirror never competes with the primary site.

export const SITE_URL = "https://quotecraft-studio.vercel.app";
export const SITE_NAME = "QuoteCraft Studio";
export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "QuoteCraft Studio — free freelance quote and proposal builder",
};

export function pageMetadata({
  title,
  description,
  path,
  noindex = false,
  absoluteTitle = false,
  type = "website",
}) {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title: fullTitle,
      description,
      siteName: SITE_NAME,
      locale: "en_US",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE.url],
    },
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: { index: false, follow: false },
          },
        }
      : {}),
  };
}

// FAQPage structured data. `faqs` is [[question, answer], ...] and must
// match FAQ content visibly rendered on the same page.
export function faqJsonLd(faqs) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}

// Article + BreadcrumbList structured data for guide pages.
export function articleJsonLd({ title, description, path, datePublished }) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: title,
      description,
      url: `${SITE_URL}${path}`,
      mainEntityOfPage: `${SITE_URL}${path}`,
      datePublished,
      dateModified: datePublished,
      author: {
        "@type": "Person",
        name: "Ali Ashhad",
        url: "https://github.com/AliAshad11",
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
      image: `${SITE_URL}${OG_IMAGE.url}`,
      inLanguage: "en",
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "Guides",
          item: `${SITE_URL}/guides`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: title,
          item: `${SITE_URL}${path}`,
        },
      ],
    },
  ];
}
