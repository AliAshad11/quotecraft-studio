// Guide index data — single source of truth for the /guides listing,
// footer links and sitemap entries. Add a guide here and a matching
// app/guides/<slug>/page.js, and it appears everywhere.
export const GUIDES = [
  {
    slug: "how-to-write-a-freelance-price-quote",
    title: "How to Write a Freelance Price Quote",
    description:
      "What to include in a freelance price quote — itemised services, tax, advance payment, validity date and terms — with a worked example and a copy-ready structure.",
    datePublished: "2027-01-01",
    readingTime: "5 min read",
  },
  {
    slug: "how-much-advance-payment-to-ask-clients",
    title: "How Much Advance Payment Should You Ask Clients For?",
    description:
      "How to choose an advance payment percentage as a freelancer: common splits by project size and client trust, milestone options, and polite wording for your quote.",
    datePublished: "2027-01-01",
    readingTime: "5 min read",
  },
];

export const guidePath = (guide) => `/guides/${guide.slug}`;
