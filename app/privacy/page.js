import Link from "next/link";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "QuoteCraft Studio privacy policy: what data we store, why, and your choices. Free quotes stay in your browser; Pro quotes sync to your account.",
  path: "/privacy",
});

export default function Page() {
  return (
    <div className="shell narrow">
      <article className="marketing prose">
        <h1>Privacy Policy</h1>
        <p><em>Last updated: 1 January 2027.</em></p>
        <h2>Free quotes stay in your browser</h2>
        <p>Quotes you create without a Pro account are stored only in your browser's local storage on your device. They are not uploaded to our servers.</p>
        <h2>Account data</h2>
        <p>If you sign up, we store your name, email and a securely hashed password (never the password itself). If you use Pro cloud sync, your synced quotes are stored in your account so you can open them on any device.</p>
        <h2>Payments</h2>
        <p>Pro subscriptions are processed by Paddle, our merchant of record, on Paddle's secure hosted checkout. We never see or store your card or bank details. Paddle shares subscription status with us so we can unlock Pro.</p>
        <h2>Email</h2>
        <p>We send transactional email only: account welcome, password reset, contact-form confirmations, and payment receipts/notifications. No marketing email without your consent.</p>
        <h2>Contact messages</h2>
        <p>Messages sent through the contact form are stored so we can reply, and emailed to the site owner.</p>
        <h2>Your choices</h2>
        <p>You can delete synced quotes from your dashboard at any time. To delete your account and its data, contact us via the <Link href="/contact">contact page</Link> and we will remove it.</p>
        <h2>Cookies</h2>
        <p>We use one essential cookie to keep you logged in. No advertising or cross-site tracking cookies.</p>
      </article>
    </div>
  );
}
