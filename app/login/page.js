import AuthForm from "@/components/AuthForm";

export const metadata = {
  title: "Log in",
  description: "Log in to QuoteCraft Studio to open your dashboard and synced quotes.",
  alternates: { canonical: "/login" },
};

export default function Page() {
  return <div className="shell narrow"><AuthForm mode="login" /></div>;
}
