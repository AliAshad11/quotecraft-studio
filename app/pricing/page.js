import Link from "next/link";
import PricingClient from "@/components/PricingClient";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Pricing — Free Builder, Pro $5/month",
  description:
    "QuoteCraft Studio pricing: free quote builder forever, Pro cloud sync for $5 USD/month. Online checkout is being set up. Cancel anytime.",
  path: "/pricing",
});

export default function Page() {
  return <div className="shell"><section className="marketing"><h1>Pricing</h1><p>Start free. Upgrade only when you want your quotes synced to your account on every device.</p><PricingClient />
        <p>New to quoting clients? Read <Link href="/guides/how-to-write-a-freelance-price-quote">how to write a freelance price quote</Link> and <Link href="/guides/how-much-advance-payment-to-ask-clients">how much advance payment to ask for</Link>.</p>
      </section></div>;
}
