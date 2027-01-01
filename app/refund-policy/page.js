import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Refund Policy",
  description:
    "QuoteCraft Studio refund policy for Pro subscriptions billed through Paddle: how to cancel and request a refund.",
  path: "/refund-policy",
});

export default function Page() {
  return (
    <div className="shell narrow">
      <article className="marketing prose">
        <h1>Refund Policy</h1>
        <p><em>Last updated: 1 January 2027.</em></p>
        <h2>Cancel anytime</h2>
        <p>You can cancel Pro at any time using the link in your Paddle receipt email. Cancellation stops future renewals; Pro stays active until the end of the period you already paid for. The free builder remains available.</p>
        <h2>Refunds</h2>
        <p>If Pro did not work for you, contact us within 14 days of a charge via the <Link href="/contact">contact page</Link> and we will arrange a refund of that charge through Paddle, our merchant of record. Refunds are returned to your original payment method by Paddle.</p>
        <h2>Renewals</h2>
        <p>Subscriptions renew automatically each month. If a renewal charge surprises you, contact us within 14 days and we will refund it and cancel the subscription.</p>
        <h2>Failed payments</h2>
        <p>If a renewal payment fails, Paddle retries and emails you to update your payment method. Pro may pause when the paid period ends; your synced quotes are not deleted.</p>
      </article>
    </div>
  );
}
