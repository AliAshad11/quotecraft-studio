import ContactForm from "@/components/ContactForm";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact QuoteCraft Studio — questions, feedback and Pro support. We reply by email.",
  path: "/contact",
});

export default function Page() {
  return <div className="shell narrow"><section className="marketing"><h1>Contact us</h1><p>Questions about quotes, Pro billing or anything else? Send a message — you will get an email confirmation, and we reply by email.</p><ContactForm /></section></div>;
}
