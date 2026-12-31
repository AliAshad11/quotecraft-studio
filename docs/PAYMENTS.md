# Payments — Paddle Billing (sandbox first, then live)

QuoteCraft Pro is sold through **Paddle Billing**, a merchant of record:
Paddle hosts the checkout, collects card payments, handles tax/VAT,
renews subscriptions automatically, and pays out to Ali's merchant
account. Our site never collects or stores card or bank details.
Pakistan-based sellers are not excluded by Paddle (verify current
availability and payout options during account verification).

Pro unlocks **only** after a signature-verified Paddle webhook
(`subscription.activated` / `transaction.completed`). Renewals, failed
payments, cancellations and refunds arrive as webhooks and trigger
emails to the customer and to `OWNER_EMAIL`.

## Ali's steps — sandbox (test mode)

1. Create a free account at https://sandbox-vendors.paddle.com (Paddle
   sandbox) — separate from the live account.
2. Catalog → Products → create "QuoteCraft Pro" with a recurring
   monthly price (e.g. USD 5/month). Copy the **price ID** (`pri_...`).
3. Developer tools → Authentication → create an **API key**.
4. Developer tools → Notifications → add destination
   `https://quotecraft-studio.vercel.app/api/webhooks/paddle`, select
   subscription + transaction + adjustment events, copy the
   **webhook secret**.
5. Developer tools → Client-side tokens → create one (for overlay checkout).
6. Checkout settings → set a default payment link domain if Paddle asks.
7. Give Muse the values via the secure vault / Vercel env (never in
   chat or code): `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`,
   `PADDLE_PRICE_PRO`, `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN`,
   `PADDLE_ENV=sandbox`.
8. Test: sign up on the site, upgrade with Paddle's test card
   `4242 4242 4242 4242` (any future expiry/CVC), confirm Pro unlocks,
   receipt email arrives, and the admin panel shows the payment event.
   Also test cancel + failed-payment flows from the Paddle sandbox.

## Ali's steps — go live

1. Create/verify the live Paddle account at https://vendors.paddle.com
   with identity + payout bank details (Paddle pays out to your bank).
2. Recreate the product/price in live, add the live webhook destination,
   create live API key + client token.
3. Swap the Vercel env values to the live ones and set
   `PADDLE_ENV=production`. Redeploy.
4. Make one real small purchase yourself and refund it from Paddle to
   verify the full loop (checkout → webhook → Pro → emails → refund).

## Environment variables

| Variable | Purpose |
|---|---|
| `PADDLE_API_KEY` | Server API key (create checkout transactions) |
| `PADDLE_WEBHOOK_SECRET` | Verifies webhook signatures |
| `PADDLE_PRICE_PRO` | Price ID of the Pro monthly price |
| `PADDLE_ENV` | `sandbox` (default) or `production` |
| `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` | Client token for overlay checkout |
| `RESEND_API_KEY`, `EMAIL_FROM`, `OWNER_EMAIL` | Transactional email |
| `SESSION_SECRET` | Signs login sessions |
| `PLATFORM_ADMIN_EMAIL` | Owner account that sees /admin |
| `BLOB_READ_WRITE_TOKEN` | Private Vercel Blob production database |

Without Paddle env vars the pricing page shows an honest
"payment being set up" message — there is no fake checkout.
