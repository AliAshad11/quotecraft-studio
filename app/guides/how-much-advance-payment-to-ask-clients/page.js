import Link from "next/link";
import GuideArticle from "@/components/GuideArticle";
import { GUIDES } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

const guide = GUIDES[1];

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: "/guides/how-much-advance-payment-to-ask-clients",
  type: "article",
});

const FAQS = [
  [
    "Is asking for a 50% advance normal for freelancers?",
    "Yes — 50% to start and 50% on completion is one of the most common splits for small and medium freelance projects. Clients who have hired freelancers before usually expect an advance; it is a standard business practice, not a sign of distrust.",
  ],
  [
    "What if the client refuses to pay an advance?",
    "Offer a smaller first phase instead: a paid discovery, design mockup or first milestone with its own small advance. If a client refuses any payment before delivery on a first project, treat that as a warning sign and consider walking away — you would be carrying all of the risk.",
  ],
  [
    "Should the advance be refundable?",
    "Decide this before you start and write it on the quote. A common approach is that the advance books your time and covers work already done, so it is not refunded once work has begun, while any amount beyond the work completed is returned. Whatever you choose, stating it clearly prevents disputes.",
  ],
  [
    "Advance payment or deposit — which word should I use?",
    "Both are understood. “Advance payment” is clearer for services because it says the money is part of the project price, paid early. “Deposit” is more common for bookings and rentals. On a quote, show the percentage and the exact amount, for example “40% advance due to start: $420”.",
  ],
];

export default function Page() {
  return (
    <GuideArticle guide={guide} faqs={FAQS}>
      <p>
        An advance payment does three jobs at once: it confirms the client is
        serious, it covers your time if the project stalls, and it means you
        are never working for weeks with nothing paid. The question is not
        whether to ask — it is how much. Here is how to choose a percentage
        you can defend politely.
      </p>

      <h2>Common advance splits by situation</h2>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Situation</th>
              <th scope="col">Common split</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Small project, new client</td>
              <td>50% advance, 50% on completion</td>
              <td>Simple, balanced, and the amount at risk stays small for both sides.</td>
            </tr>
            <tr>
              <td>Medium project, new client</td>
              <td>40% advance, 60% on completion</td>
              <td>A lower first payment is easier to approve while still covering your start.</td>
            </tr>
            <tr>
              <td>Large or long project</td>
              <td>30% advance, then milestone payments</td>
              <td>Neither side is exposed for the whole project; each stage is paid as it is approved.</td>
            </tr>
            <tr>
              <td>Repeat client who pays on time</td>
              <td>25–30% advance, or milestone billing</td>
              <td>Trust is earned both ways — a smaller advance rewards a good payment history.</td>
            </tr>
            <tr>
              <td>Project with upfront costs</td>
              <td>Advance covers costs + part of your fee</td>
              <td>Hosting, stock, ads or subcontractors should never come out of your pocket.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        These are starting points, not rules. The right percentage is the one
        that covers the work you will do before the next payment — no more,
        no less.
      </p>

      <h2>How to choose your percentage</h2>
      <ul>
        <li>
          <strong>Cover your first block of work.</strong> If the first week
          of a four-week project is design, the advance should at least cover
          that week.
        </li>
        <li>
          <strong>Match the risk.</strong> A brand-new client found online is
          a bigger risk than a client referred by someone you trust. It is
          reasonable for the advance to reflect that.
        </li>
        <li>
          <strong>Keep the maths obvious.</strong> Round percentages — 30%,
          40%, 50% — are easier for a client to approve than 37%. Show both
          the percentage and the exact amount on the quote.
        </li>
        <li>
          <strong>Use milestones on big projects.</strong> Instead of one
          large advance, split the project into stages (design, build,
          launch) and invoice each stage as it is approved. The client sees
          progress; you are never more than one stage unpaid.
        </li>
      </ul>

      <h2>Wording you can copy onto your quote</h2>
      <p>
        Keep it short, friendly and factual. For example:
      </p>
      <blockquote className="guide-quote">
        <p>
          “To book your start date, a 40% advance ($420) is due on approval
          of this quote. The remaining 60% ($630) is due on launch. Work
          begins once the advance is received.”
        </p>
      </blockquote>
      <p>
        Notice what this does: it gives a reason (booking the start date),
        states exact amounts, and sets the expectation that work starts after
        payment — without sounding like an ultimatum. Putting the split on
        the quote itself, as described in{" "}
        <Link href="/guides/how-to-write-a-freelance-price-quote">
          how to write a freelance price quote
        </Link>
        , means the client agrees to it before any invoice is sent.
      </p>

      <h2>If a client pushes back</h2>
      <ul>
        <li>
          <strong>Shrink the first step, not the principle.</strong> Offer a
          small paid first phase — a mockup, an audit, a first milestone —
          with its own advance. A serious client can say yes to a small
          commitment.
        </li>
        <li>
          <strong>Explain the booking, not your bills.</strong> “The advance
          reserves my calendar for your project” lands better than “I need
          the money”.
        </li>
        <li>
          <strong>Do not start “while payment is processed”.</strong> Agree
          that work begins when the advance arrives, and hold that line
          kindly. Every exception teaches the client that terms are optional.
        </li>
        <li>
          <strong>Be willing to walk away.</strong> A client who refuses any
          advance, any milestone and any written quote is telling you how the
          final payment conversation will go.
        </li>
      </ul>
      <p>
        When you have picked your percentage, add it to your quote in the{" "}
        <Link href="/#create-quote">free QuoteCraft builder</Link> — it
        calculates the advance due now and the balance on completion
        automatically, and prints both on the PDF. Pro adds cloud sync across
        devices; see <Link href="/pricing">pricing</Link>.
      </p>
    </GuideArticle>
  );
}
