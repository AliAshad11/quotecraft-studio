import Link from "next/link";
import QuoteBuilder from "@/components/QuoteBuilder";
import { PLANS } from "@/lib/plans";
import { GUIDES, guidePath } from "@/lib/guides";
import { pageMetadata, faqJsonLd } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "QuoteCraft Studio — Professional Price Quotes for Freelancers",
  description:
    "QuoteCraft Studio helps freelancers and small agencies create a professional price quote in minutes — add services, tax and advance payment, then download a clean PDF to send the client. Free to start.",
  path: "/",
  absoluteTitle: true,
});

const FAQS = [
  ["Do I need an account to make a quote?", "No. The builder is free without sign-up and your quotes save in your browser. An account with Pro adds cloud sync so quotes follow you to any device."],
  ["How do I send the quote to my client?", "Click Print / PDF to download a clean A4 document, or Copy summary for a plain-text version you can paste into WhatsApp or email."],
  ["Can I ask for an advance payment?", "Yes. Set an advance percentage and the quote shows the advance due now and the balance on completion — for example 40% to start, 60% on delivery."],
  ["Which currencies are supported?", "USD, PKR, EUR, GBP, AED, SAR, INR and BDT, with correct symbols and formatting."],
  ["How does Pro billing work?", "Pro is $5 USD per month. Online checkout is being set up; when it opens, payment will go through Paddle's secure hosted checkout — we never see your card details. It will renew automatically and you can cancel anytime."],
  ["Is my data private?", "Free quotes never leave your browser. Pro quotes are stored in your account so you can open them anywhere. See the Privacy Policy for details."],
];

export default function HomePage() {
  return (
    <div className="shell" id="top">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
      <section className="hero">
        <p className="eyebrow">For freelancers &amp; small agencies</p>
        <h1>Send a professional price quote in minutes — not a messy message.</h1>
        <p className="hero-sub">
          QuoteCraft Studio helps freelancers and small agencies create a
          professional price quote in minutes — add services, tax and advance
          payment, then download a clean PDF to send the client.
        </p>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#create-quote">Create my quote — free</a>
          <Link className="btn btn-ghost" href="/pricing">See pricing</Link>
        </div>
        <p className="hero-note">Free builder · No sign-up needed · PDF ready to send</p>
      </section>

      <section className="marketing" aria-labelledby="who-heading">
        <h2 id="who-heading">Who it is for</h2>
        <div className="card-grid">
          <article className="info-card"><h3>Freelancers</h3><p>Designers, developers, writers and consultants who price projects client by client and want to look established from the first message.</p></article>
          <article className="info-card"><h3>Small agencies &amp; studios</h3><p>Teams sending several quotes a week who need consistent branding, quote numbers and status tracking (Draft, Sent, Accepted, Declined).</p></article>
          <article className="info-card"><h3>Anyone tired of spreadsheets</h3><p>If your quote is a screenshot of a calculator, QuoteCraft turns it into a document a client can approve and pay against.</p></article>
        </div>
      </section>

      <section className="marketing" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works — a real example</h2>
        <ol className="steps">
          <li><strong>Add your services.</strong> A web designer in Lahore quotes a bakery: “Website design &amp; build — Rs 85,000” and “Hosting &amp; domain (1 year) — Rs 12,000”.</li>
          <li><strong>Set tax and advance.</strong> She adds 0% tax and a 40% advance. QuoteCraft shows the total Rs 97,000, advance due now Rs 38,800, balance on launch Rs 58,200.</li>
          <li><strong>Download and send.</strong> One click makes a clean PDF with her logo, quote number and payment terms. She sends it on WhatsApp; the client approves and pays the advance.</li>
        </ol>
        <p>New to quoting? Start with our guide on <Link href="/guides/how-to-write-a-freelance-price-quote">how to write a freelance price quote</Link>, then try it below — the builder is already filled with a clearly labelled sample quote (in PKR, like the example) that you can edit or delete.</p>
      </section>

      <QuoteBuilder />

      <section className="marketing" aria-labelledby="features-heading">
        <h2 id="features-heading">Features</h2>
        <div className="card-grid">
          <article className="info-card"><h3>Live totals</h3><p>Discount, tax and advance-payment split recalculate as you type — no calculator errors.</p></article>
          <article className="info-card"><h3>Your branding</h3><p>Upload your company logo; it appears on the quote preview and the PDF.</p></article>
          <article className="info-card"><h3>Saved quotes</h3><p>Search, filter by status and sort your quotes. Pro syncs them to your account on every device.</p></article>
          <article className="info-card"><h3>8 currencies</h3><p>USD, PKR, EUR, GBP, AED, SAR, INR and BDT with correct formatting.</p></article>
          <article className="info-card"><h3>Copy-ready summary</h3><p>A plain-text version for WhatsApp or email when a PDF is too formal.</p></article>
          <article className="info-card"><h3>Client-ready PDF</h3><p>A polished A4 document with quote number, dates, terms and totals.</p></article>
        </div>
      </section>

      <section className="marketing" aria-labelledby="pricing-heading">
        <h2 id="pricing-heading">Pricing</h2>
        <div className="card-grid pricing-grid">
          {PLANS.map((plan) => (
            <article key={plan.id} className="info-card price-card">
              <h3>{plan.name}</h3>
              <p className="price"><strong>{plan.priceLabel}</strong> <span>{plan.period}</span></p>
              <p>{plan.tagline}</p>
              <ul>{plan.features.map((f) => <li key={f}>{f}</li>)}</ul>
              <Link className="btn btn-primary" href={plan.id === "pro" ? "/pricing" : "/#create-quote"}>
                {plan.id === "pro" ? "Upgrade to Pro" : "Start free"}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="marketing" aria-labelledby="guides-heading">
        <h2 id="guides-heading">Guides for freelancers</h2>
        <div className="card-grid">
          {GUIDES.map((guide) => (
            <article key={guide.slug} className="info-card">
              <h3>
                <Link href={guidePath(guide)}>{guide.title}</Link>
              </h3>
              <p>{guide.description}</p>
              <p className="guide-meta">{guide.readingTime}</p>
            </article>
          ))}
        </div>
        <p><Link href="/guides">Browse all guides</Link></p>
      </section>

      <section className="marketing" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Frequently asked questions</h2>
        <div className="faq-list">
          {FAQS.map(([q, a]) => (
            <details key={q} className="faq-item"><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>
    </div>
  );
}
