import AdminClient from "@/components/AdminClient";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Admin",
  description:
    "QuoteCraft Studio platform admin panel.",
  path: "/admin",
  noindex: true,
});

export default function Page() {
  return <div className="shell"><AdminClient /></div>;
}
