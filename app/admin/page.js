import AdminClient from "@/components/AdminClient";

export const metadata = {
  title: "Admin",
  description: "QuoteCraft Studio platform admin panel.",
  alternates: { canonical: "/admin" },
};

export default function Page() {
  return <div className="shell"><AdminClient /></div>;
}
