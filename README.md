# QuoteCraft Studio

A freelance quote & proposal builder. Create a professional quote in minutes:
add the client and services, watch the totals update live, then save it, copy a
plain-text summary for email/WhatsApp, or print / save it as a PDF.

**Live demo: coming soon** — the live link will be added here once the project
is deployed.

## Features

- **Client & project details** — client name, project title, currency
  (USD, PKR, EUR, GBP), valid-until date, payment terms and notes.
- **Line items** — add, edit and remove services with description, quantity
  and rate; every line shows its amount.
- **Live totals** — subtotal, discount % and tax % (discount applied first,
  then tax), and the grand total, updating as you type.
- **Saved quotes** — save multiple quotes in your browser (`localStorage`),
  then load, duplicate or delete them, with search by client or project.
- **Stats header** — saved-quotes count, total quoted value and average quote.
- **Copy summary** — one click copies a clean plain-text quote for email or
  WhatsApp.
- **Print / PDF** — a clean print stylesheet prints only the quote itself.
- **Validation** — clear inline messages (client name required, at least one
  service with a rate above 0, quantity at least 1).
- **Sample data** — two example quotes are loaded on first visit so you can see
  how it works straight away.
- **Responsive & accessible** — works on mobile, tablet and desktop, with
  labelled fields and visible focus states.
- **Private by design** — no backend, no accounts, no tracking; quotes never
  leave your browser.

## Tech stack

- [Next.js](https://nextjs.org/) (App Router) + [React](https://react.dev/)
- Plain CSS (dark, responsive design — no CSS framework)
- Browser `localStorage` for saved quotes
- Node.js built-in test runner (`node:test`) for unit tests
- No external APIs, no secrets, no paid services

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
  page.js          Main page: state, saving, stats, copy/print actions
  globals.css      All styles, including responsive and print styles
components/
  QuoteEditor.js   Client details, line items, discount/tax inputs
  QuotePreview.js  Live paper-style quote preview and action buttons
  SavedQuotes.js   Saved quotes list with search, load/duplicate/delete
lib/
  calculations.js  Pure functions: line amounts, totals, formatting,
                   validation and the plain-text summary
  sampleData.js    Example quotes shown on first load
tests/
  calculations.test.js  Unit tests for the calculation logic
```

## How totals work

1. Each line amount is `quantity × rate`, rounded to cents.
2. The discount percentage is taken off the subtotal.
3. Tax is charged on the discounted amount.
4. The grand total is the discounted amount plus tax.

## Contributing

Contributions are welcome — bug reports, feature ideas, documentation and
code. See [CONTRIBUTING.md](CONTRIBUTING.md) for good first contributions and
how to open a pull request.

## License

MIT — free to use, learn from and build on. See [LICENSE](LICENSE).
