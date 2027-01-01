import { ResetForm } from "@/components/PasswordForms";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Reset password",
  description:
    "Choose a new password for your QuoteCraft Studio account.",
  path: "/reset-password",
  noindex: true,
});

export default function Page() {
  return <div className="shell narrow"><div className="panel auth-panel"><h1>Choose a new password</h1><ResetForm /></div></div>;
}
