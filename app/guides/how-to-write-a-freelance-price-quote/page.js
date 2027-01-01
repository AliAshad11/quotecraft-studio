import Link from "next/link";
import GuideArticle from "@/components/GuideArticle";
import { GUIDES } from "@/lib/guides";
import { pageMetadata } from "@/lib/seo";

const guide = GUIDES[0];

export const metadata = pageMetadata({
  title: guide.title,
  description: guide.description,
  path: "/guides/how-to-write-a-freelance-price-quote",
  type: "article",
});

const FAQS = [
  [
    "How long should a freelance quote be valid for?",
    "14 to 30 days is common. A validity date protects you if your costs or availability change, and it gives the client a clear reason to decide. Put the date on the quote itself, for example “Valid until 15 January 2027”.",
  ],
  [
    "What is the difference between a quote and an invoice?",
    "A quote is sent before the work starts and states what you will do and what it will cost, so the client can approve it. An invoice is sent when payment is due — often for the advance first, then the balance on completion — and asks for that payment. A quote is not a request for payment by itself.",
  ],
  [
    "Should tax be included in the price or added on top?",
    "Either can work, but say which one you are doing. Show tax as its own line with the rate (for example “Tax 5%”) so the client can see the subtotal, the tax amount and the total separately. Never leave the client guessing whether the total already includes tax.",
  ],
  [
    "Do I need special software to write a quote?",
    "No. A clear document with the sections in this guide is enough. A quote builder such as QuoteCraft Studio simply does the maths for you — line items, discount, tax and the advance split — and produces a clean PDF you can send on WhatsApp or email.",
  ],
];

export default function Page() {
  return (
    <GuideArticle guide={guide} faqs={FAQS}>
      <p>
        A price sent as a plain chat message — “it will cost about $800” —
        leaves the client guessing what is included, when they pay, and how
        long the price holds. A written quote answers all three questions
        before they are asked, and it makes you look like a business rather
        than a risk. Here is exactly what to put in one.
      </p>

      <h2>What every freelance price quote should include</h2>
      <ol>
        <li>
          <strong>Your details.</strong> Your name or business name, email
          and phone/WhatsApp, and your logo if you have one. The client
          should never have to search for how to reply.
        </li>
        <li>
          <strong>The client and the project.</strong> Client name and a
          short project title, such as “Website redesign &amp; online
          booking”.
        </li>
        <li>
          <strong>Quote number and dates.</strong> A simple number (for
          example QC-2027-001), the issue date, and a “valid until” date —
          14 to 30 days is typical.
        </li>
        <li>
          <strong>Itemised services.</strong> One line per service with a
          short description of what is included, quantity and rate. Itemising
          shows the client what they are paying for and makes it easy to add
          or remove a line without renegotiating everything.
        </li>
        <li>
          <strong>Subtotal, discount, tax and total.</strong> Show each step
          separately. If you offer a discount, showing it as its own line is
          more persuasive than quietly lowering the total.
        </li>
        <li>
          <strong>Advance payment and balance.</strong> State how much is due
          to start and how much on completion — for example “40% advance to
          start, balance on launch”. Our guide on{" "}
          <Link href="/guides/how-much-advance-payment-to-ask-clients">
            how much advance payment to ask clients for
          </Link>{" "}
          helps you pick the percentage.
        </li>
        <li>
          <strong>Terms in plain language.</strong> What is included and what
          is not (for example “2 revision rounds included; content and
          hosting are supplied by the client”), expected timeline, and what
          you need from the client to start.
        </li>
        <li>
          <strong>The next step.</strong> One clear sentence: “Reply to
          approve, and I will send the advance invoice and book your start
          date.” Clients approve faster when the next step is obvious.
        </li>
      </ol>

      <h2>A worked example</h2>
      <p>
        A designer quotes a bakery for a new website. Instead of one lump
        sum, the quote reads:
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col">Qty</th>
              <th scope="col">Rate</th>
              <th scope="col">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Website design &amp; build (5 pages, mobile-friendly)</td>
              <td>1</td>
              <td>$850</td>
              <td>$850</td>
            </tr>
            <tr>
              <td>Menu &amp; online ordering setup</td>
              <td>1</td>
              <td>$150</td>
              <td>$150</td>
            </tr>
            <tr>
              <td>Subtotal</td>
              <td></td>
              <td></td>
              <td>$1,000</td>
            </tr>
            <tr>
              <td>Tax (5%)</td>
              <td></td>
              <td></td>
              <td>$50</td>
            </tr>
            <tr>
              <td>
                <strong>Total</strong>
              </td>
              <td></td>
              <td></td>
              <td>
                <strong>$1,050</strong>
              </td>
            </tr>
            <tr>
              <td>Advance due to start (40%)</td>
              <td></td>
              <td></td>
              <td>$420</td>
            </tr>
            <tr>
              <td>Balance on launch (60%)</td>
              <td></td>
              <td></td>
              <td>$630</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        The client can see the scope, the maths and the payment split at a
        glance. Nothing needs a follow-up message to explain — which is the
        point of a quote.
      </p>

      <h2>Five mistakes that lose freelance quotes</h2>
      <ul>
        <li>
          <strong>Vague scope.</strong> “Website — $1,000” invites the client
          to assume everything is included. Describe each service in one
          line.
        </li>
        <li>
          <strong>No validity date.</strong> Without one, a client can accept
          a six-month-old price after your costs have changed.
        </li>
        <li>
          <strong>Hidden tax.</strong> Adding tax after the client has agreed
          to a total feels like a price increase. Show it on the quote.
        </li>
        <li>
          <strong>No advance.</strong> Starting work with nothing paid puts
          all the risk on you. Even a modest advance filters out clients who
          were never serious.
        </li>
        <li>
          <strong>Calculator screenshots.</strong> A screenshot of numbers
          does not look like a business document. A clean PDF with your name,
          quote number and terms does.
        </li>
      </ul>

      <h2>Quote vs estimate vs invoice</h2>
      <p>
        An <strong>estimate</strong> is a rough range before you know the
        full scope (“probably $700–$900”). A <strong>quote</strong> is a firm
        price for a defined scope that the client can approve. An{" "}
        <strong>invoice</strong> comes after approval, when a payment — the
        advance, a milestone or the final balance — is actually due. Sending
        the right document at each stage avoids most payment misunderstandings.
      </p>
      <p>
        Ready to write yours? The{" "}
        <Link href="/#create-quote">free QuoteCraft builder</Link> follows
        exactly this structure — add services, tax and an advance percentage,
        then download a clean PDF. See <Link href="/pricing">pricing</Link>{" "}
        if you want your quotes synced across devices with Pro.
      </p>
    </GuideArticle>
  );
}
