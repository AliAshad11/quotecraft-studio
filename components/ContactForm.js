"use client";
import { useState } from "react";
import { isMirror } from "@/components/AuthProvider";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  if (isMirror) return <p>This mirror cannot send messages. Use the contact form at <a href="https://quotecraft-studio.vercel.app/contact">quotecraft-studio.vercel.app/contact</a>.</p>;

  async function submit(e) {
    e.preventDefault(); setBusy(true); setStatus(""); setErrors({});
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) { setErrors(data.errors || {}); setStatus(data.error || "Could not send."); return; }
      setStatus(data.message); setForm({ name: "", email: "", subject: "", message: "", website: "" });
    } catch { setStatus("Network error — please try again."); }
    finally { setBusy(false); }
  }
  const field = (key, label, type = "text") => (
    <div className="field">
      <label htmlFor={`contact-${key}`}>{label}</label>
      <input id={`contact-${key}`} type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} aria-invalid={Boolean(errors[key])} />
      {errors[key] ? <p className="error-text" role="alert">{errors[key]}</p> : null}
    </div>
  );
  return (
    <form onSubmit={submit} noValidate className="contact-form">
      {field("name", "Your name")}
      {field("email", "Email", "email")}
      {field("subject", "Subject")}
      <div className="field">
        <label htmlFor="contact-message">Message</label>
        <textarea id="contact-message" rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={Boolean(errors.message)} />
        {errors.message ? <p className="error-text" role="alert">{errors.message}</p> : null}
      </div>
      <div className="honeypot" aria-hidden="true">
        <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></label>
      </div>
      {status ? <p className="form-note" role="status">{status}</p> : null}
      <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
    </form>
  );
}
