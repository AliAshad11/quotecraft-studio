import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";

const SITE_URL = "https://quotecraft-studio.vercel.app";
const TITLE = "QuoteCraft Studio — Free Freelance Quote & Proposal Builder";
const DESCRIPTION =
  "QuoteCraft Studio helps freelancers and small agencies create a professional price quote in minutes — add services, tax and advance payment, then download a clean PDF to send the client. Free to start.";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | QuoteCraft Studio",
  },
  description: DESCRIPTION,
  keywords: [
    "freelance quote builder",
    "free quote generator",
    "proposal builder",
    "freelance invoice quote",
    "quote maker online",
    "client quote template",
    "freelancer tools",
    "small business quotes",
    "advance payment calculator",
    "QuoteCraft Studio",
  ],
  authors: [{ name: "Ali Ashhad", url: "https://github.com/AliAshad11" }],
  creator: "Ali Ashhad",
  publisher: "Ali Ashhad",
  applicationName: "QuoteCraft Studio",
  category: "Business",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    title: TITLE,
    description: DESCRIPTION,
    siteName: "QuoteCraft Studio",
    locale: "en_US",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "QuoteCraft Studio — free freelance quote and proposal builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f6f3ec",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "QuoteCraft Studio",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (web browser)",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  isAccessibleForFree: true,
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
  author: {
    "@type": "Person",
    name: "Ali Ashhad",
    url: "https://github.com/AliAshad11",
  },
  featureList: [
    "Live quote totals with discount and tax",
    "Advance payment and balance split",
    "Saved quotes with search, status filter and sorting",
    "Eight currencies",
    "Copy-ready plain-text quote summary",
    "Client-ready print and PDF quote document",
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AuthProvider>
          <ScrollToTop />
          <Header />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
