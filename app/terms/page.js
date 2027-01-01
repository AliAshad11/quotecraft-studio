import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "QuoteCraft Studio terms of service: free builder, Pro subscription, acceptable use and liability.",
  path: "/terms",
});

export default function Page() {
  return (
    <div className="shell narrow">
      <article className="marketing prose">
        <h1>Terms of Service</h1>
        <p><em>Last updated: 1 January 2027.</em></p>
        <h2>The service</h2>
        <p>QuoteCraft Studio provides a quote-building tool. The free plan works in your browser; Pro adds account cloud sync and dashboard history for a monthly subscription.</p>
        <h2>Your quotes are your responsibility</h2>
        <p>You are responsible for the accuracy of prices, taxes and terms in quotes you create and send. QuoteCraft is a document tool, not accounting, tax or legal advice.</p>
        <h2>Accounts</h2>
        <p>Keep your password private; you are responsible for activity under your account. Provide a real email so password reset and payment receipts reach you.</p>
        <h2>Pro subscription</h2>
        <p>Pro is billed monthly through Paddle, our merchant of record, and renews automatically until you cancel. Cancelling keeps Pro until the end of the paid period. Prices may change with notice before your next renewal.</p>
        <h2>Acceptable use</h2>
        <p>Do not use QuoteCraft for fraud, spam or unlawful quotes, and do not attempt to break, overload or reverse-engineer the service's security.</p>
        <h2>Availability &amp; liability</h2>
        <p>We work to keep QuoteCraft available and correct, but the service is provided "as is" without warranties. To the extent allowed by law, our liability is limited to the amount you paid in the last 12 months.</p>
        <h2>Changes</h2>
        <p>We may update these terms; material changes will be noted on this page with a new date.</p>
      </article>
    </div>
  );
}
