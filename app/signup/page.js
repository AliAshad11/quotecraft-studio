import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Sign up free",
  description: "Create a free QuoteCraft Studio account. Pro adds cloud sync across devices.",
  alternates: { canonical: "/signup" },
};

export default function Page() {
  return <div className="shell narrow"><AuthForm mode="signup" /></div>;
}
