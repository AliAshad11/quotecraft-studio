# QuoteCraft Studio

A freelance quote & proposal builder. Create a professional quote in minutes:
add the client and services, watch the totals update live, then save it, copy a
plain-text summary for email/WhatsApp, or print / save it as a PDF.

**Live demo: https://quotecraft-studio.vercel.app**
**Free mirror (GitHub Pages): https://aliashad11.github.io/quotecraft-studio/**

## Features

- **Your business details & logo** — business/freelancer name, email, phone
  and your **company logo** (upload PNG/JPG/SVG/WebP; large images are
  automatically resized), shown beside your company name in the quote header
  and PDF, saved with each quote and remembered for new quotes. No logo yet?
  A clean initials badge is shown instead.
- **Quote numbers & status** — auto-generated numbers (e.g. `QC-2026-001`,
  editable) and a Draft / Sent / Accepted / Declined status with coloured
  badges and a status filter for saved quotes.
- **Client & project details** — client name, project title, currency
  (USD, PKR, EUR, GBP, AED, SAR, INR, BDT), issue date, valid-until date,
  payment terms and notes. Dates display in one friendly format everywhere
  (e.g. 14 Jan 2027).
- **Line items** — add, edit and remove services; descriptions are wrapping
  text areas so nothing is ever cut off, and every line shows its amount.
  Blank rows never appear on the client-facing quote.
- **Live totals** — subtotal, discount % and tax % (discount applied first,
  then tax), the grand total, and an optional **advance %** split into
  "Advance due" and "Balance on completion", updating as you type.
- **Saved quotes** — save multiple quotes in your browser (`localStorage`),
  then load, duplicate or delete them, with search by client, project or
  quote number, status filtering, and sorting (newest, oldest, highest or
  lowest value).
- **Stats header** — saved-quotes count, total quoted value and average quote.
- **Copy summary** — one click copies a clean plain-text quote (business,
  number, services, totals, advance split) for email or WhatsApp.
- **Professional print / PDF** — the preview is a client-ready A4 document:
  business header, quote number and dates, itemised table, totals box with
  advance/balance, payment terms, notes and footer. Printing outputs only
  the quote document, exactly as previewed.
- **Inline validation** — clear messages appear as you type or leave a field
  (client name, quantity, rate, discount/tax/advance ranges, email), plus
  save-time checks and toast feedback for every action.
- **Sample data** — two example quotes are loaded on first visit so you can see
  how it works straight away.
- **Responsive & accessible** — flawless on mobile, tablet and desktop, with
  labelled fields, comfortable touch targets, strong contrast and visible
  focus states.
- **Private by design** — no backend, no accounts, no tracking; quotes never
  leave your browser.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/)
- Plain CSS (dark, responsive design — no CSS framework)
- Browser `localStorage` for saved quotes
- Node.js built-in test runner (`node:test`) for unit tests
- No external APIs, no secrets, no paid services

## SEO & deployment

Deployed free on two hosts: Vercel (primary,
https://quotecraft-studio.vercel.app) and a GitHub Pages mirror
(https://aliashad11.github.io/quotecraft-studio/, deployed automatically by
`.github/workflows/deploy-pages.yml` on every push to `main`). Canonical URLs
always point at the Vercel domain, so search engines treat Vercel as the
primary version.

SEO included:

- Keyword-rich title and description, keywords, author/creator metadata
- Canonical URL, Open Graph and Twitter `summary_large_image` cards with a
  1200×630 share image
- `robots.txt` and `sitemap.xml` (Next.js metadata routes)
- JSON-LD `WebApplication` structured data (free offer, author, features)
- Semantic HTML with a single H1, labelled sections and accessible controls
- Fast static rendering, fully responsive design

## Preview

![QuoteCraft Studio preview](docs/preview.svg)

## Getting started

Prerequisites: [Node.js](https://nodejs.org/) 20 or newer.

```bash
# 1. Clone the repository
git clone https://github.com/AliAshad11/quotecraft-studio.git
cd quotecraft-studio

# 2. Install dependencies
npm install

# 3. Run the development server
npm run dev
```

Then open <http://localhost:3000> in your browser.

### Other commands

```bash
npm test        # run the unit tests
npm run build   # production build
npm start       # serve the production build
```

## Project structure

```
app/
  layout.js        Root layout and page metadata
  page.js          Main page: state, saving, stats, toast, copy/print actions
  globals.css      All styles, including responsive and print styles
components/
  QuoteEditor.js   Business/client details, line items, totals inputs
  QuotePreview.js  Client-ready quote document (preview = printed PDF)
  SavedQuotes.js   Saved quotes with search, status filter and sorting
lib/
  calculations.js  Pure functions: line amounts, totals with advance split,
                   money/date formatting, quote numbers, validation and
                   the plain-text summary
  sampleData.js    Example quotes shown on first load
tests/
  calculations.test.js  Unit tests for the calculation logic
```

## How totals work

1. Each line amount is `quantity × rate`, rounded to cents.
2. The discount percentage is taken off the subtotal.
3. Tax is charged on the discounted amount.
4. The grand total is the discounted amount plus tax.
5. If an advance percentage is set, "Advance due" is that percentage of the
   grand total and "Balance on completion" is the remainder.

## Contributing

Contributions are welcome — bug reports, feature ideas, documentation and
code. See [CONTRIBUTING.md](CONTRIBUTING.md) for good first contributions and
how to open a pull request.

## License

MIT — free to use, learn from and build on. See [LICENSE](LICENSE).
