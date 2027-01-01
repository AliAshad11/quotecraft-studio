import AuthForm from "@/components/AuthForm";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Log in",
  description:
    "Log in to QuoteCraft Studio to open your dashboard and synced quotes.",
  path: "/login",
  noindex: true,
});

export default function Page() {
  return <div className="shell narrow"><AuthForm mode="login" /></div>;
}
