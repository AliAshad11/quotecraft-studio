// Transactional email via Resend. When RESEND_API_KEY is not set the
// email is logged to the DB emailLog as "skipped" — never claimed sent,
// never crashes the request that triggered it.
import { id } from "./db.js";

export const OWNER_EMAIL = () => process.env.OWNER_EMAIL || "ashhad374@gmail.com";
const FROM = () => process.env.EMAIL_FROM || "QuoteCraft Studio <onboarding@resend.dev>";
export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY);

function layout(title, bodyHtml) {
  return `<div style="font-family:Georgia,serif;background:#f6f3ec;padding:32px 16px">
  <div style="max-width:560px;margin:0 auto;background:#fffdf8;border:1px solid #e7dfcf;border-radius:16px;padding:32px">
    <p style="margin:0 0 4px;font-size:20px;font-weight:bold;color:#3b1d6e">QuoteCraft Studio</p>
    <h1 style="margin:8px 0 16px;font-size:22px;color:#241b33">${title}</h1>
    <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#3d3550">${bodyHtml}</div>
    <p style="margin-top:28px;font-family:Arial,sans-serif;font-size:12px;color:#8a7f9e">
      QuoteCraft Studio — professional quotes for freelancers.<br>
      <a href="https://quotecraft-studio.vercel.app" style="color:#6d28d9">quotecraft-studio.vercel.app</a>
    </p>
  </div></div>`;
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const templates = {
  welcome: (user) => ({
    subject: "Welcome to QuoteCraft Studio",
    html: layout("Welcome aboard", `<p>Hi ${esc(user.name)},</p><p>Your QuoteCraft Studio account is ready. The quote builder is free forever; Pro adds cloud sync so your quotes follow you to any device.</p><p><a href="https://quotecraft-studio.vercel.app/dashboard" style="color:#6d28d9">Open your dashboard</a></p>`),
  }),
  passwordReset: (user, link) => ({
    subject: "Reset your QuoteCraft Studio password",
    html: layout("Reset your password", `<p>Hi ${esc(user.name)},</p><p>Click the link below to choose a new password. It expires in 1 hour.</p><p><a href="${esc(link)}" style="color:#6d28d9">Reset my password</a></p><p>If you did not ask for this, ignore this email — your password stays unchanged.</p>`),
  }),
  contactOwner: (msg) => ({
    subject: `New QuoteCraft contact message: ${msg.subject}`,
    html: layout("New contact message", `<p><strong>From:</strong> ${esc(msg.name)} &lt;${esc(msg.email)}&gt;</p><p><strong>Subject:</strong> ${esc(msg.subject)}</p><p>${esc(msg.message).replace(/\n/g, "<br>")}</p>`),
  }),
  contactAck: (msg) => ({
    subject: "We received your message — QuoteCraft Studio",
    html: layout("Thanks for writing", `<p>Hi ${esc(msg.name)},</p><p>We received your message about “${esc(msg.subject)}” and will reply by email as soon as we can.</p>`),
  }),
  paymentReceipt: (user, detail) => ({
    subject: "Your QuoteCraft Pro subscription is active",
    html: layout("Payment confirmed", `<p>Hi ${esc(user.name)},</p><p>Thank you — your QuoteCraft <strong>Pro</strong> subscription is now active${detail?.amount ? ` (${esc(detail.amount)})` : ""}. Cloud sync and your dashboard history are unlocked.</p><p>Paddle (our payment provider) emails the official invoice/receipt separately. You can cancel anytime from your Paddle receipt link; access continues until the end of the paid period.</p>`),
  }),
  paymentOwner: (user, detail) => ({
    subject: `QuoteCraft payment: ${detail?.event || "subscription event"}`,
    html: layout("Payment event", `<p><strong>Customer:</strong> ${esc(user?.name)} &lt;${esc(user?.email)}&gt;</p><p><strong>Event:</strong> ${esc(detail?.event)}</p>${detail?.amount ? `<p><strong>Amount:</strong> ${esc(detail.amount)}</p>` : ""}`),
  }),
  paymentFailed: (user) => ({
    subject: "Your QuoteCraft Pro payment did not go through",
    html: layout("Payment failed", `<p>Hi ${esc(user.name)},</p><p>Your latest Pro renewal payment failed, so Pro features may pause when the current period ends. Please update your payment method using the link in Paddle's email, or reply to this email for help.</p>`),
  }),
  subscriptionCanceled: (user) => ({
    subject: "Your QuoteCraft Pro subscription was canceled",
    html: layout("Subscription canceled", `<p>Hi ${esc(user.name)},</p><p>Your Pro subscription is canceled. You keep Pro until the end of the period you already paid for, and the free quote builder stays available forever. Your synced quotes are not deleted.</p>`),
  }),
};

// db is optional: when provided (inside mutate) the log entry is stored.
export async function sendEmail(db, { to, subject, html }) {
  const entry = { id: id("email"), to, subject, status: "skipped", createdAt: new Date().toISOString() };
  if (!emailConfigured()) { db?.emailLog?.unshift(entry); return entry; }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM(), to, subject, html }),
    });
    entry.status = res.ok ? "sent" : "failed";
    if (!res.ok) entry.error = `Resend ${res.status}`;
  } catch (err) { entry.status = "failed"; entry.error = String(err.message || err); }
  if (db) { db.emailLog.unshift(entry); db.emailLog = db.emailLog.slice(0, 300); }
  return entry;
}
