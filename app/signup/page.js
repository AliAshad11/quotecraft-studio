import AuthForm from "@/components/AuthForm";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Sign up free",
  description:
    "Create a free QuoteCraft Studio account. Pro adds cloud sync across devices.",
  path: "/signup",
  noindex: true,
});

export default function Page() {
  return <div className="shell narrow"><AuthForm mode="signup" /></div>;
}
