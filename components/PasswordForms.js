"use client";
import { useState } from "react";
import Link from "next/link";
import { isMirror } from "@/components/AuthProvider";

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  if (isMirror) return <p>Password reset lives on the <a href="https://quotecraft-studio.vercel.app/forgot-password">main site</a>.</p>;
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    try {
      const res = await fetch("/api/auth/forgot-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const d = await res.json();
      setStatus(d.message || d.error || "Something went wrong.");
    } catch { setStatus("Network error — please try again."); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="forgot-email">Email</label>
        <input id="forgot-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      {status ? <p className="form-note" role="status">{status}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Sending…" : "Email me a reset link"}</button>
      <p>Remembered it? <Link href="/login">Log in</Link></p>
    </form>
  );
}

export function ResetForm() {
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true);
    const token = new URLSearchParams(window.location.search).get("token") || "";
    try {
      const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
      const d = await res.json();
      setStatus(d.message || d.error || "Something went wrong.");
      if (res.ok) setTimeout(() => { window.location.href = "/login"; }, 1200);
    } catch { setStatus("Network error — please try again."); }
    finally { setBusy(false); }
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="reset-password">New password</label>
        <input id="reset-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <p className="field-hint">At least 8 characters.</p></div>
      {status ? <p className="form-note" role="status">{status}</p> : null}
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Updating…" : "Set new password"}</button>
    </form>
  );
}
