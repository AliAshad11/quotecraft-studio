import test from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword, createSession, readSession, newResetToken, hashToken } from "../lib/auth.js";
import { verifyPaddleSignature, signPaddlePayload, applyPaddleEvent, paddleConfigured } from "../lib/paddle.js";
import { sanitiseQuote } from "../lib/quotes.js";
import { isPro } from "../lib/plans.js";
import { templates } from "../lib/email.js";

test("password hashing and session round-trip", () => {
  const stored = hashPassword("CorrectHorse1");
  assert.ok(verifyPassword("CorrectHorse1", stored));
  assert.ok(!verifyPassword("wrong-password", stored));
  const token = createSession("user_1");
  assert.equal(readSession(token), "user_1");
  assert.equal(readSession(token + "x"), null);
});

test("reset token stored only as hash", () => {
  const { token, tokenHash } = newResetToken();
  assert.notEqual(token, tokenHash);
  assert.equal(hashToken(token), tokenHash);
});

test("paddle signature verification", () => {
  const body = JSON.stringify({ event_type: "subscription.activated" });
  const header = signPaddlePayload(body, "whsec_test");
  assert.ok(verifyPaddleSignature(body, header, "whsec_test"));
  assert.ok(!verifyPaddleSignature(body, header, "wrong-secret"));
  assert.ok(!verifyPaddleSignature(body + " ", header, "whsec_test"));
  assert.ok(!verifyPaddleSignature(body, null, "whsec_test"));
  const old = signPaddlePayload(body, "whsec_test", Math.floor(Date.now() / 1000) - 3600);
  assert.ok(!verifyPaddleSignature(body, old, "whsec_test"));
});

function dbWithUser() {
  return {
    users: [{ id: "user_1", name: "Test User", email: "test@example.com", plan: "free", paddleCustomerId: null, paddleSubscriptionId: null, planExpiresAt: null }],
    quotes: [], messages: [], paymentEvents: [], emailLog: [],
  };
}

test("subscription.activated unlocks Pro and queues receipt emails", () => {
  const db = dbWithUser();
  const { user, emails } = applyPaddleEvent(db, {
    event_id: "evt_1", event_type: "subscription.activated",
    data: { id: "sub_1", customer_id: "ctm_1", status: "active", custom_data: { userId: "user_1" }, current_billing_period: { ends_at: "2027-02-01T00:00:00Z" } },
  });
  assert.equal(user.plan, "pro");
  assert.ok(isPro(user));
  assert.equal(user.paddleSubscriptionId, "sub_1");
  assert.deepEqual(emails.map((e) => e.kind), ["paymentReceipt", "paymentOwner"]);
  // duplicate delivery is a no-op
  const again = applyPaddleEvent(db, { event_id: "evt_1", event_type: "subscription.activated", data: {} });
  assert.ok(again.duplicate);
});

test("transaction.completed unlocks Pro; payment_failed and canceled email the customer", () => {
  const db = dbWithUser();
  applyPaddleEvent(db, { event_id: "evt_2", event_type: "transaction.completed",
    data: { subscription_id: "sub_9", custom_data: { userId: "user_1" }, details: { totals: { grand_total: "500", currency_code: "USD" } } } });
  assert.equal(db.users[0].plan, "pro");
  assert.equal(db.paymentEvents[0].amount, "5.00 USD");
  const failed = applyPaddleEvent(db, { event_id: "evt_3", event_type: "transaction.payment_failed", data: { custom_data: { userId: "user_1" } } });
  assert.equal(failed.emails[0].kind, "paymentFailed");
  const canceled = applyPaddleEvent(db, { event_id: "evt_4", event_type: "subscription.canceled",
    data: { custom_data: { userId: "user_1" }, current_billing_period: { ends_at: "2027-02-01T00:00:00Z" } } });
  assert.equal(canceled.emails[0].kind, "subscriptionCanceled");
  assert.ok(isPro(db.users[0])); // until period end
  db.users[0].planExpiresAt = "2020-01-01T00:00:00Z";
  assert.ok(!isPro(db.users[0]));
});

test("paddleConfigured needs key and price", () => {
  assert.ok(!paddleConfigured({}));
  assert.ok(paddleConfigured({ PADDLE_API_KEY: "k", PADDLE_PRICE_PRO: "pri_1" }));
});

test("sanitiseQuote validates and strips junk", () => {
  const { quote, errors } = sanitiseQuote({
    clientName: "  Bakery  ", currency: "XXX", status: "Hacked", advancePercent: 250,
    businessLogo: "javascript:alert(1)",
    items: [{ service: "Site", quantity: 1, rate: 85000 }],
  });
  assert.equal(quote.clientName, "Bakery");
  assert.equal(quote.currency, "USD");
  assert.equal(quote.status, "Draft");
  assert.equal(quote.advancePercent, 100);
  assert.equal(quote.businessLogo, "");
  assert.deepEqual(errors, {});
  assert.ok(sanitiseQuote({}).errors.clientName);
});

test("email templates render branded HTML with escaped input", () => {
  const mail = templates.welcome({ name: "<script>x</script>" });
  assert.match(mail.subject, /Welcome/);
  assert.ok(!mail.html.includes("<script>x</script>"));
  assert.match(mail.html, /QuoteCraft Studio/);
});
