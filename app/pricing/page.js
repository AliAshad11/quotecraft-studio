import PricingClient from "@/components/PricingClient";

export const metadata = {
  title: "Pricing",
  description: "QuoteCraft Studio pricing: free quote builder forever, Pro cloud sync for $5 USD/month. Online checkout is being set up. Cancel anytime.",
  alternates: { canonical: "/pricing" },
};

export default function Page() {
  return <div className="shell"><section className="marketing"><h1>Pricing</h1><p>Start free. Upgrade only when you want your quotes synced to your account on every device.</p><PricingClient /></section></div>;
}
