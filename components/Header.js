"use client";
import { useState } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import { useAuth, isMirror } from "@/components/AuthProvider";

export default function Header() {
  const { user, refresh } = useAuth();
  const [open, setOpen] = useState(false);
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setOpen(false); await refresh(); window.location.href = "/";
  }
  const close = () => setOpen(false);
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link className="brand" href="/" aria-label="QuoteCraft Studio home" onClick={close}>
          <Logo size={46} tagline idSuffix="header" />
        </Link>
        <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <span aria-hidden="true">{open ? "✕" : "☰"}</span>
        </button>
        <nav id="main-nav" className={`site-nav${open ? " nav-open" : ""}`} aria-label="Main navigation">
          <Link href="/#create-quote" onClick={close}>Create quote</Link>
          <Link href="/pricing" onClick={close}>Pricing</Link>
          <Link href="/about" onClick={close}>About</Link>
          <Link href="/contact" onClick={close}>Contact</Link>
          {isMirror ? (
            <a href="https://quotecraft-studio.vercel.app/login">Log in on main site</a>
          ) : user === undefined ? (
            <span className="nav-placeholder" aria-hidden="true" />
          ) : user ? (
            <>
              <Link href="/dashboard" onClick={close}>Dashboard</Link>
              {user.platformAdmin ? <Link href="/admin" onClick={close}>Admin</Link> : null}
              <button type="button" className="nav-logout" onClick={logout}>Log out ({user.name.split(" ")[0]})</button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={close}>Log in</Link>
              <Link href="/signup" className="nav-cta" onClick={close}>Sign up free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
