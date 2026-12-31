/**
 * Sample quotes shown on first load so the studio is never empty.
 * Dates are filled in by the page on mount (14 days from today).
 */

export function createSampleQuote() {
  return {
    id: "sample-bright-dental",
    clientName: "Bright Dental Clinic",
    projectTitle: "Website redesign & online booking",
    currency: "USD",
    validUntil: "",
    paymentTerms: "50% upfront, 50% on launch",
    notes: "Includes one round of design revisions. Content provided by client.",
    discountPercent: 10,
    taxPercent: 0,
    items: [
      {
        id: "sample-item-design",
        service: "Website design",
        description: "Homepage + 5 inner pages, mobile-first",
        quantity: 1,
        rate: 800,
      },
      {
        id: "sample-item-development",
        service: "Development",
        description: "WordPress build with booking forms",
        quantity: 1,
        rate: 950,
      },
      {
        id: "sample-item-seo",
        service: "Speed & SEO setup",
        description: "Core Web Vitals, meta tags, sitemap",
        quantity: 1,
        rate: 250,
      },
    ],
  };
}

export function createSecondSampleQuote() {
  return {
    id: "sample-northwind",
    clientName: "Northwind Outfitters",
    projectTitle: "E-commerce store setup",
    currency: "USD",
    validUntil: "",
    paymentTerms: "40% upfront, 60% before launch",
    notes: "Product photos and descriptions supplied by client.",
    discountPercent: 0,
    taxPercent: 5,
    items: [
      {
        id: "sample-item-store",
        service: "Store setup",
        description: "Theme, payments, shipping zones",
        quantity: 1,
        rate: 1200,
      },
      {
        id: "sample-item-products",
        service: "Product uploads",
        description: "Per batch of 20 products",
        quantity: 3,
        rate: 90,
      },
    ],
  };
}

export function createBlankQuote(id) {
  return {
    id,
    clientName: "",
    projectTitle: "",
    currency: "USD",
    validUntil: "",
    paymentTerms: "",
    notes: "",
    discountPercent: 0,
    taxPercent: 0,
    items: [
      { id: `${id}-item-1`, service: "", description: "", quantity: 1, rate: "" },
    ],
  };
}
