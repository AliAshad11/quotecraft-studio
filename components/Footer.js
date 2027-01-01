"use client";
import Link from "next/link";
import Logo from "@/components/Logo";
import { useAuth } from "@/components/AuthProvider";
import { GUIDES, guidePath } from "@/lib/guides";

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <p className="footer-name"><Logo size={40} idSuffix="footer" /></p>
          <p className="footer-desc">
            Professional price quotes for freelancers and small agencies —
            add services, tax and advance payment, then download a clean
            PDF to send your client.
          </p>
        </div>
        <nav className="footer-col" aria-label="Product">
          <p className="footer-heading">Product</p>
          <Link href="/#create-quote">Create a quote</Link>
          <Link href="/pricing">Pricing</Link>
          {user ? <Link href="/dashboard">Dashboard</Link> : <Link href="/signup">Sign up free</Link>}
          <Link href="/about">About</Link>
        </nav>
        <nav className="footer-col" aria-label="Guides">
          <p className="footer-heading">Guides</p>
          <Link href="/guides">All guides</Link>
          {GUIDES.map((guide) => (
            <Link key={guide.slug} href={guidePath(guide)}>{guide.title}</Link>
          ))}
        </nav>
        <nav className="footer-col" aria-label="Support and legal">
          <p className="footer-heading">Support &amp; legal</p>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy Policy</Link>
          <Link href="/terms">Terms of Service</Link>
          <Link href="/refund-policy">Refund Policy</Link>
        </nav>
        <nav className="footer-col" aria-label="Open source">
          <p className="footer-heading">Open source</p>
          <a href="https://github.com/AliAshad11/quotecraft-studio" target="_blank" rel="noreferrer">GitHub repository</a>
          <a href="https://github.com/AliAshad11/quotecraft-studio/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Contribute</a>
          <a href="https://aliashad11.github.io/quotecraft-studio/">Free-tool mirror</a>
        </nav>
      </div>
      <div className="footer-bottom">
        <p>©{" "}{new Date().getFullYear()}{" "}QuoteCraft Studio · Open source under the MIT License</p>
        <p>Built by <a href="https://github.com/AliAshad11" target="_blank" rel="noreferrer">Ali Ashhad</a></p>
      </div>
    </footer>
  );
}
