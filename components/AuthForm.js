"use client";
import { useState } from "react";
import Link from "next/link";
import { useAuth, isMirror } from "@/components/AuthProvider";

export default function AuthForm({ mode }) {
  const { refresh } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isSignup = mode === "signup";

  if (isMirror) return (
    <div className="panel auth-panel"><h1>Accounts live on the main site</h1>
      <p>This is the free-tool mirror. Log in or sign up at <a href="https://quotecraft-studio.vercel.app/login">quotecraft-studio.vercel.app</a>.</p></div>
  );

  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage(""); setErrors({});
    try {
      const res = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setErrors(data.errors || {}); setMessage(data.error || "Something went wrong."); return; }
      await refresh();
      window.location.href = "/dashboard";
    } catch { setMessage("Network error — please try again."); }
    finally { setBusy(false); }
  }
  const field = (key, label, type, autoComplete) => (
    <div className="field">
      <label htmlFor={`auth-${key}`}>{label}</label>
      <input id={`auth-${key}`} type={type} autoComplete={autoComplete} value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })} aria-invalid={Boolean(errors[key])} />
      {errors[key] ? <p className="error-text" role="alert">{errors[key]}</p> : null}
    </div>
  );
  return (
    <div className="panel auth-panel">
      <h1>{isSignup ? "Create your free account" : "Log in"}</h1>
      <p>{isSignup ? "Free forever. Pro adds cloud sync across devices." : "Welcome back to QuoteCraft Studio."}</p>
      {mode === "login" ? <p className="demo-note">Demo account: <strong>demo@quotecraft.demo</strong> / <strong>Demo1234!</strong> (Pro demo, sample data)</p> : null}
      <form onSubmit={submit} noValidate>
        {isSignup ? field("name", "Your name", "text", "name") : null}
        {field("email", "Email", "email", "email")}
        {field("password", "Password", "password", isSignup ? "new-password" : "current-password")}
        {message ? <p className="form-error" role="alert">{message}</p> : null}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Please wait…" : isSignup ? "Sign up free" : "Log in"}
        </button>
      </form>
      {isSignup
        ? <p>Already have an account? <Link href="/login">Log in</Link></p>
        : <p>New here? <Link href="/signup">Sign up free</Link> · <Link href="/forgot-password">Forgot password?</Link></p>}
    </div>
  );
}
