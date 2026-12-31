import DashboardClient from "@/components/DashboardClient";

export const metadata = {
  title: "Dashboard",
  description: "Your QuoteCraft Studio dashboard: plan, synced cloud quotes and history.",
  alternates: { canonical: "/dashboard" },
};

export default function Page() {
  return <div className="shell"><DashboardClient /></div>;
}
