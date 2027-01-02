# QuoteCraft Studio

**QuoteCraft Studio helps freelancers and small agencies create a
professional price quote in minutes — add services, tax and advance
payment, then download a clean PDF to send the client.**

**Live: https://quotecraft-studio.vercel.app**
**Free-tool mirror (GitHub Pages): https://aliashad11.github.io/quotecraft-studio/**
(marketing pages + free builder; accounts/billing live on the main site)

Demo account (Pro, sample data): `demo@quotecraft.demo` / `Demo1234!`

![QuoteCraft Studio preview](docs/preview.svg)

## Who it is for

Freelancers and small agencies who price projects client by client and
want a quote that looks like a business — services, discount, tax,
advance-payment split, terms — instead of a price in a chat message.

## Features

- **Free quote builder, no sign-up** — business details + logo upload,
  client/project, line items, live totals (discount → tax → advance
  split), 8 currencies (USD, PKR, EUR, GBP, AED, SAR, INR, BDT),
  quote numbers, Draft/Sent/Accepted/Declined status.
- **Client-ready PDF** — polished A4 print document; copy-ready
  plain-text summary for WhatsApp/email.
- **Saved quotes** — search, status filter, sorting, stats; free quotes
  save in your browser and never leave your device.
- **Accounts** — sign up, log in, password reset by email (hashed
  tokens), rate-limited login, secure session cookie.
- **Pro cloud sync ($5/month)** — quotes saved to your account, dashboard
  history + search, open on any device. Server-side plan gating.
- **Payments via Paddle** — hosted checkout (merchant of record),
  auto-renewing subscription, signature-verified webhooks unlock Pro,
  renewal/failure/cancel/refund handling. We never see card details.
  See [docs/PAYMENTS.md](docs/PAYMENTS.md).
- **Transactional email (Resend)** — welcome, password reset, contact
  confirmation + owner notification, payment receipts, failed-payment
  and cancellation notices. Unconfigured email is logged as skipped,
  never claimed sent.
- **Admin panel** — platform owner sees users, subscriptions, payment
  events, contact messages and the email log.
- **SEO** — unique titles/descriptions/canonical/Open Graph/Twitter per
  page (via `lib/seo.js`), sitemap + robots, Organization/WebSite/
  SoftwareApplication/FAQ/Article JSON-LD, canonical to the Vercel domain,
  auth/dashboard/admin `noindex`, and freelancer guides under `/guides`
  (registered in `lib/guides.js`).

## Architecture

```
Browser ── Next.js App Router (pages + API routes)
             ├─ lib/db.js      repository: private Vercel Blob JSON in
             │                 production, local data/db.json in dev
             ├─ lib/auth.js    scrypt passwords, HMAC sessions, reset tokens
             ├─ lib/paddle.js  checkout creation + webhook verification
             ├─ lib/email.js   Resend templates + email log
             └─ lib/calculations.js  pure quote maths (unit-tested)
Paddle ──webhooks──▶ /api/webhooks/paddle ──▶ plan unlock + emails
```

The GitHub Pages mirror is a static export (`GITHUB_PAGES=true npm run
build`): marketing pages + the free builder, with account/billing UI
pointing to the main site. Canonical SEO always targets Vercel.

## Getting started

Prerequisites: Node.js 20+.

```bash
git clone https://github.com/AliAshad11/quotecraft-studio.git
cd quotecraft-studio
npm install
cp .env.example .env.local   # fill values; all optional for the free builder
npm run dev                  # http://localhost:3000
```

```bash
npm test                     # unit tests (calculations, auth, Paddle, email)
npm run build                # production build
GITHUB_PAGES=true npm run build   # static mirror build
npm start                    # serve production build
```

Environment variables are documented in `.env.example` and
[docs/PAYMENTS.md](docs/PAYMENTS.md). Secrets live only in env vars —
never in code.

## Sandbox payment test

1. Follow the sandbox steps in [docs/PAYMENTS.md](docs/PAYMENTS.md).
2. Sign up on the site, open Pricing, upgrade with Paddle test card
   `4242 4242 4242 4242`.
3. Confirm: Pro unlocks (dashboard), receipt email arrives, admin panel
   shows the payment event. Cancel from the Paddle receipt link and
   confirm the cancellation email.

## Contributing

Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT — see [LICENSE](LICENSE). Built by
[Ali Ashhad](https://github.com/AliAshad11).

## ⭐ Star & contribute

If this project helped you, please **star the repo** — it helps other people discover it. Want to improve it? Pick a [`good first issue`](https://github.com/AliAshad11/quotecraft-studio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22), read [CONTRIBUTING.md](CONTRIBUTING.md), and open a pull request. Every genuine contribution is reviewed and credited.
