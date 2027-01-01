/**
 * Sample quotes shown on first load so the studio is never empty.
 * Dates are filled in by the page on mount (issue date today,
 * valid until 14 days from today).
 */

const SAMPLE_BUSINESS = {
  businessName: "Studio North Design",
  businessEmail: "hello@studionorth.example",
  businessPhone: "+92 300 1234567",
  // No fake logo image: the preview shows an initials monogram until
  // the user uploads their real company logo.
  businessLogo: "",
};

export function createSampleQuote(year = new Date().getFullYear()) {
  return {
    id: "sample-bright-dental",
    isSample: true,
    quoteNumber: `QC-${year}-001`,
    status: "Sent",
    ...SAMPLE_BUSINESS,
    clientName: "Bright Dental Clinic (sample)",
    projectTitle: "Website redesign & online booking",
    currency: "PKR",
    issueDate: "",
    validUntil: "",
    paymentTerms: "50% advance to book the project, balance on launch",
    notes: "Includes one round of design revisions. Content provided by client.",
    discountPercent: 10,
    taxPercent: 0,
    advancePercent: 50,
    items: [
      {
        id: "sample-item-design",
        service: "Website design",
        description: "Homepage + 5 inner pages, mobile-first layout",
        quantity: 1,
        rate: 240000,
      },
      {
        id: "sample-item-development",
        service: "Development",
        description: "WordPress build with online booking forms",
        quantity: 1,
        rate: 285000,
      },
      {
        id: "sample-item-seo",
        service: "Speed & SEO setup",
        description: "Core Web Vitals, meta tags and sitemap",
        quantity: 1,
        rate: 75000,
      },
    ],
  };
}

export function createSecondSampleQuote(year = new Date().getFullYear()) {
  return {
    id: "sample-northwind",
    isSample: true,
    quoteNumber: `QC-${year}-002`,
    status: "Draft",
    ...SAMPLE_BUSINESS,
    clientName: "Northwind Outfitters (sample)",
    projectTitle: "E-commerce store setup",
    currency: "PKR",
    issueDate: "",
    validUntil: "",
    paymentTerms: "40% advance, balance before launch",
    notes: "Product photos and descriptions supplied by client.",
    discountPercent: 0,
    taxPercent: 5,
    advancePercent: 40,
    items: [
      {
        id: "sample-item-store",
        service: "Store setup",
        description: "Theme, payments and shipping zones",
        quantity: 1,
        rate: 360000,
      },
      {
        id: "sample-item-products",
        service: "Product uploads",
        description: "Per batch of 20 products, images included",
        quantity: 3,
        rate: 27000,
      },
    ],
  };
}

export function createBlankQuote(id, business = {}, quoteNumber = "") {
  return {
    id,
    quoteNumber,
    status: "Draft",
    businessName: business.businessName ?? "",
    businessEmail: business.businessEmail ?? "",
    businessPhone: business.businessPhone ?? "",
    businessLogo: business.businessLogo ?? "",
    clientName: "",
    projectTitle: "",
    currency: "USD",
    issueDate: "",
    validUntil: "",
    paymentTerms: "",
    notes: "",
    discountPercent: 0,
    taxPercent: 0,
    advancePercent: 0,
    items: [
      { id: `${id}-item-1`, service: "", description: "", quantity: 1, rate: "" },
    ],
  };
}
