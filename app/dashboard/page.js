import DashboardClient from "@/components/DashboardClient";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Dashboard",
  description:
    "Your QuoteCraft Studio dashboard: plan, synced cloud quotes and history.",
  path: "/dashboard",
  noindex: true,
});

export default function Page() {
  return <div className="shell"><DashboardClient /></div>;
}
