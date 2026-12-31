import { ResetForm } from "@/components/PasswordForms";

export const metadata = {
  title: "Reset password",
  description: "Choose a new password for your QuoteCraft Studio account.",
  alternates: { canonical: "/reset-password" },
};

export default function Page() {
  return <div className="shell narrow"><div className="panel auth-panel"><h1>Choose a new password</h1><ResetForm /></div></div>;
}
