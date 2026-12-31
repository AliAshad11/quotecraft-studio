import crypto from "node:crypto";

// Paddle Billing — merchant of record, hosted checkout, auto-renewing
// subscriptions, payouts to the seller's merchant account. Our site never
// sees card details. Pro unlocks ONLY after a signature-verified webhook.

export function paddleConfigured(env = process.env) {
  return Boolean(env.PADDLE_API_KEY && env.PADDLE_PRICE_PRO);
}
export function paddleApiBase(env = process.env) {
  return env.PADDLE_ENV === "production" ? "https://api.paddle.com" : "https://sandbox-api.paddle.com";
}

// Paddle-Signature header: "ts=<unix>;h1=<hex hmac of `${ts}:${rawBody}`>"
export function verifyPaddleSignature(rawBody, header, secret, toleranceSec = 300) {
  if (!secret || !header) return false;
  const parts = Object.fromEntries(String(header).split(";").map((p) => {
    const i = p.indexOf("="); return [p.slice(0, i).trim(), p.slice(i + 1).trim()];
  }));
  if (!parts.ts || !parts.h1) return false;
  if (Math.abs(Date.now() / 1000 - Number(parts.ts)) > toleranceSec) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${parts.ts}:${rawBody}`).digest("hex");
  try { return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(parts.h1)); }
  catch { return false; }
}
export function signPaddlePayload(rawBody, secret, ts = Math.floor(Date.now() / 1000)) {
  const h1 = crypto.createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest("hex");
  return `ts=${ts};h1=${h1}`;
}

export async function createCheckoutTransaction(user, env = process.env, fetchFn = fetch) {
  const res = await fetchFn(`${paddleApiBase(env)}/transactions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.PADDLE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ price_id: env.PADDLE_PRICE_PRO, quantity: 1 }],
      custom_data: { userId: user.id, plan: "pro", app: "quotecraft-studio" },
      customer: user.paddleCustomerId ? { id: user.paddleCustomerId } : undefined,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.detail || `Paddle error ${res.status}`);
  return { transactionId: data.data.id, checkoutUrl: data.data.checkout?.url || null };
}

function findUser(db, data) {
  const userId = data?.custom_data?.userId;
  return db.users.find((u) => u.id === userId)
    || db.users.find((u) => u.paddleCustomerId && u.paddleCustomerId === data?.customer_id)
    || db.users.find((u) => u.paddleSubscriptionId && u.paddleSubscriptionId === (data?.subscription_id || data?.id))
    || null;
}
function amountLabel(data) {
  const t = data?.details?.totals;
  if (!t?.grand_total) return null;
  return `${(Number(t.grand_total) / 100).toFixed(2)} ${t.currency_code || ""}`.trim();
}

// Applies a verified Paddle event to the DB. Returns {user, emails:[{to,kind,detail}]}
// kinds are template names from lib/email.js. Idempotent per event_id.
export function applyPaddleEvent(db, event) {
  const type = event?.event_type || "";
  const data = event?.data || {};
  if (db.paymentEvents.some((e) => e.eventId === event.event_id)) return { duplicate: true, emails: [] };
  const user = findUser(db, data);
  const record = {
    id: `pay_${event.event_id || Date.now()}`, eventId: event.event_id || null, type,
    userId: user?.id || data?.custom_data?.userId || null,
    amount: amountLabel(data), createdAt: new Date().toISOString(),
  };
  db.paymentEvents.unshift(record);
  db.paymentEvents = db.paymentEvents.slice(0, 500);
  if (!user) return { user: null, emails: [] };
  if (data.customer_id) user.paddleCustomerId = data.customer_id;
  const emails = [];
  const periodEnd = data.current_billing_period?.ends_at || data.next_billed_at || null;

  if (["subscription.activated", "subscription.created", "subscription.updated", "subscription.resumed"].includes(type)) {
    if (data.id) user.paddleSubscriptionId = data.id;
    const active = ["active", "trialing", "past_due"].includes(data.status) || type !== "subscription.updated";
    if (active) { user.plan = "pro"; user.planExpiresAt = periodEnd; }
    if (type === "subscription.activated") {
      emails.push({ to: user.email, kind: "paymentReceipt", detail: { amount: record.amount } });
      emails.push({ to: "owner", kind: "paymentOwner", detail: { event: type, amount: record.amount } });
    }
  } else if (type === "subscription.canceled") {
    // Access continues until the paid period ends.
    user.planExpiresAt = data.canceled_at && periodEnd ? periodEnd : (periodEnd || new Date().toISOString());
    if (!periodEnd) user.plan = "free";
    emails.push({ to: user.email, kind: "subscriptionCanceled" });
    emails.push({ to: "owner", kind: "paymentOwner", detail: { event: type } });
  } else if (type === "transaction.completed") {
    user.plan = "pro";
    if (data.subscription_id) user.paddleSubscriptionId = data.subscription_id;
    emails.push({ to: user.email, kind: "paymentReceipt", detail: { amount: record.amount } });
    emails.push({ to: "owner", kind: "paymentOwner", detail: { event: type, amount: record.amount } });
  } else if (type === "transaction.payment_failed" || type === "subscription.past_due") {
    emails.push({ to: user.email, kind: "paymentFailed" });
    emails.push({ to: "owner", kind: "paymentOwner", detail: { event: type } });
  } else if (type === "adjustment.created" && data.action === "refund") {
    emails.push({ to: "owner", kind: "paymentOwner", detail: { event: "refund", amount: record.amount } });
  }
  return { user, emails };
}
