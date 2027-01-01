// Single source of truth for plans. Pro price is set in Paddle
// (PADDLE_PRICE_PRO); the display price here must match it.
export const PLANS = [
  {
    id: "free", name: "Free", priceLabel: "$0 USD", period: "forever",
    tagline: "Everything you need to send a professional quote today.",
    features: [
      "Unlimited quotes in the builder",
      "Services, discount, tax & advance-payment split",
      "8 currencies, company logo on the PDF",
      "Client-ready PDF / print document",
      "Quotes saved in this browser",
    ],
  },
  {
    id: "pro", name: "Pro", priceLabel: "$5 USD", period: "per month, cancel anytime",
    tagline: "Your quotes synced to your account, on every device.",
    features: [
      "Everything in Free",
      "Cloud sync — quotes saved to your account",
      "Dashboard with quote history & search",
      "Open and edit quotes from any device",
      "Priority email support",
    ],
  },
];
export const planById = (id) => PLANS.find((p) => p.id === id) || null;
export function isPro(user) {
  if (!user || user.plan !== "pro") return false;
  if (!user.planExpiresAt) return true;
  return new Date(user.planExpiresAt).getTime() > Date.now();
}
