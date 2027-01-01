"use client";
import { useState } from "react";
import Link from "next/link";
import { PLANS } from "@/lib/plans";
import { useAuth, isMirror } from "@/components/AuthProvider";

export default function PricingClient() {
  const { user, billingConfigured, paddleClientToken, paddleEnv } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function upgrade() {
    setBusy(true); setMessage("");
    try {
      const res = await fetch("/api/billing/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok) { setMessage(data.error || "Checkout could not start."); return; }
      if (data.transactionId && (data.clientToken || paddleClientToken)) {
        await loadPaddle(data.clientToken || paddleClientToken, data.paddleEnv || paddleEnv);
        window.Paddle.Checkout.open({ transactionId: data.transactionId });
        setMessage("Paddle checkout opened. Pro unlocks automatically after payment is confirmed.");
        return;
      }
      if (data.checkoutUrl) { window.location.href = data.checkoutUrl; return; }
      setMessage("Checkout started but no payment page was returned. Please contact support.");
    } catch { setMessage("Network error — please try again."); }
    finally { setBusy(false); }
  }
  function loadPaddle(token, env) {
    return new Promise((resolve, reject) => {
      const init = () => {
        if (env !== "production") window.Paddle.Environment.set("sandbox");
        window.Paddle.Initialize({ token });
        resolve();
      };
      if (window.Paddle) return init();
      const script = document.createElement("script");
      script.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      script.onload = init; script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  return (
    <>
      <div className="card-grid pricing-grid">
        {PLANS.map((plan) => (
          <article key={plan.id} className="info-card price-card">
            <h2>{plan.name}</h2>
            <p className="price"><strong>{plan.priceLabel}</strong> <span>{plan.period}</span></p>
            <p>{plan.tagline}</p>
            <ul>{plan.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {plan.id === "free" ? (
              <Link className="btn btn-ghost" href="/#create-quote">Start free</Link>
            ) : isMirror ? (
              <a className="btn btn-primary" href="https://quotecraft-studio.vercel.app/pricing">Upgrade on main site</a>
            ) : user?.pro ? (
              <button type="button" className="btn btn-ghost" disabled>Current plan</button>
            ) : !user ? (
              <Link className="btn btn-primary" href="/signup">Sign up, then upgrade</Link>
            ) : (
              <button type="button" className="btn btn-primary" onClick={upgrade} disabled={busy}>
                {busy ? "Opening checkout…" : "Upgrade to Pro"}
              </button>
            )}
          </article>
        ))}
      </div>
      {message ? <p className="form-note" role="status">{message}</p> : null}
      {!billingConfigured && !isMirror ? (
        <p className="form-note">Online payment is being set up — Pro checkout will open here soon. The free builder works fully meanwhile.</p>
      ) : null}
      <p className="form-note">
        {billingConfigured
          ? "Payments are processed by Paddle, our merchant of record, on their secure hosted checkout. We never see or store your card details. Subscriptions renew automatically each month until you cancel; cancelling keeps Pro until the end of the paid period."
          : "When Pro checkout opens, payments will be processed by Paddle, our merchant of record, on their secure hosted checkout — we will never see or store your card details. Subscriptions will renew automatically each month until you cancel."}{" "}
        See our <Link href="/refund-policy">Refund Policy</Link>.
      </p>
    </>
  );
}
