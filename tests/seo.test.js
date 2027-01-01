import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { pageMetadata, faqJsonLd, articleJsonLd, SITE_URL } from "../lib/seo.js";
import { GUIDES, guidePath } from "../lib/guides.js";

describe("pageMetadata", () => {
  it("gives each page its own canonical, OG and Twitter tags", () => {
    const meta = pageMetadata({
      title: "Pricing — Free Builder, Pro $5/month",
      description: "Pricing description",
      path: "/pricing",
    });
    assert.equal(meta.alternates.canonical, "/pricing");
    assert.equal(meta.openGraph.url, "/pricing");
    assert.equal(
      meta.openGraph.title,
      "Pricing — Free Builder, Pro $5/month | QuoteCraft Studio",
    );
    assert.equal(meta.twitter.title, meta.openGraph.title);
    assert.equal(meta.openGraph.images[0].url, "/og-image.png");
    assert.equal(meta.robots, undefined);
  });

  it("marks auth/dashboard-style pages noindex", () => {
    const meta = pageMetadata({
      title: "Dashboard",
      description: "Dashboard",
      path: "/dashboard",
      noindex: true,
    });
    assert.equal(meta.robots.index, false);
    assert.equal(meta.robots.googleBot.index, false);
  });

  it("keeps absolute titles free of the template suffix", () => {
    const meta = pageMetadata({
      title: "QuoteCraft Studio — Professional Price Quotes for Freelancers",
      description: "Home",
      path: "/",
      absoluteTitle: true,
    });
    assert.deepEqual(meta.title, {
      absolute:
        "QuoteCraft Studio — Professional Price Quotes for Freelancers",
    });
    assert.equal(
      meta.openGraph.title,
      "QuoteCraft Studio — Professional Price Quotes for Freelancers",
    );
  });
});

describe("structured data helpers", () => {
  it("builds FAQPage JSON-LD from visible Q&A pairs", () => {
    const ld = faqJsonLd([["Q?", "A."]]);
    assert.equal(ld["@type"], "FAQPage");
    assert.equal(ld.mainEntity[0].name, "Q?");
    assert.equal(ld.mainEntity[0].acceptedAnswer.text, "A.");
  });

  it("builds Article + BreadcrumbList with absolute Vercel URLs", () => {
    const [article, breadcrumb] = articleJsonLd({
      title: "Guide",
      description: "Desc",
      path: "/guides/example",
      datePublished: "2027-01-01",
    });
    assert.equal(article.url, `${SITE_URL}/guides/example`);
    assert.equal(article.aggregateRating, undefined);
    assert.equal(breadcrumb.itemListElement.length, 3);
    assert.equal(
      breadcrumb.itemListElement[2].item,
      `${SITE_URL}/guides/example`,
    );
  });
});

describe("guides registry", () => {
  it("has unique slugs, titles and descriptions", () => {
    const slugs = new Set(GUIDES.map((g) => g.slug));
    const titles = new Set(GUIDES.map((g) => g.title));
    const descriptions = new Set(GUIDES.map((g) => g.description));
    assert.equal(slugs.size, GUIDES.length);
    assert.equal(titles.size, GUIDES.length);
    assert.equal(descriptions.size, GUIDES.length);
    for (const guide of GUIDES) {
      assert.match(guidePath(guide), /^\/guides\/[a-z0-9-]+$/);
      assert.ok(guide.description.length >= 80);
    }
  });
});
