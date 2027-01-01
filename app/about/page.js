import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "About",
  description:
    "About QuoteCraft Studio: a free professional quote builder for freelancers and small agencies, built by Ali Ashhad and open source on GitHub.",
  path: "/about",
});

export default function Page() {
  return (
    <div className="shell narrow">
      <article className="marketing prose">
        <h1>About QuoteCraft Studio</h1>
        <p>QuoteCraft Studio helps freelancers and small agencies create a professional price quote in minutes — add services, tax and advance payment, then download a clean PDF to send the client.</p>
        <h2>Why it exists</h2>
        <p>Many talented freelancers lose work at the quoting stage: a price sent as a plain chat message looks risky, while a clear document with services, terms and an advance split looks like a business. QuoteCraft makes that document in minutes, free.</p>
        <h2>How it works</h2>
        <p>The builder runs in your browser and free quotes save on your device. Pro accounts sync quotes to the cloud so they are available on any device, with a dashboard history. Payments are handled by Paddle, our merchant of record, on their secure checkout.</p>
        <h2>Guides for freelancers</h2>
        <p>We publish practical <Link href="/guides">guides</Link> on quoting clients, including <Link href="/guides/how-to-write-a-freelance-price-quote">how to write a freelance price quote</Link> and <Link href="/guides/how-much-advance-payment-to-ask-clients">how much advance payment to ask for</Link>.</p>
        <h2>Who builds it</h2>
        <p>QuoteCraft Studio is built by <a href="https://github.com/AliAshad11">Ali Ashhad</a>, a full-stack web developer, and is open source under the MIT License. Contributions are welcome on <a href="https://github.com/AliAshad11/quotecraft-studio">GitHub</a>.</p>
      </article>
    </div>
  );
}
