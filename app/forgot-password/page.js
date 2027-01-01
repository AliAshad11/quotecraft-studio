import { ForgotForm } from "@/components/PasswordForms";
import { pageMetadata } from "@/lib/seo";


export const metadata = pageMetadata({
  title: "Forgot password",
  description:
    "Request a password reset link for your QuoteCraft Studio account.",
  path: "/forgot-password",
  noindex: true,
});

export default function Page() {
  return <div className="shell narrow"><div className="panel auth-panel"><h1>Forgot your password?</h1><p>Enter your account email and we will send a reset link. It expires in 1 hour.</p><ForgotForm /></div></div>;
}
