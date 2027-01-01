"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth, isMirror } from "@/components/AuthProvider";

export default function AdminClient() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [message, setMessage] = useState("");
  const load = useCallback(async () => {
    const res = await fetch("/api/admin/overview");
    const d = await res.json();
    if (res.ok) setData(d); else setMessage(d.error || "Could not load admin data.");
  }, []);
  useEffect(() => { if (user?.platformAdmin) load(); }, [user, load]);

  if (isMirror) return <div className="panel"><h1>Admin lives on the main site</h1></div>;
  if (user === undefined) return <div className="panel" aria-busy="true"><h1>Admin panel</h1><p>Loading…</p></div>;
  if (!user) return <div className="panel"><h1>Log in first</h1><p><Link href="/login">Log in</Link></p></div>;
  if (!user.platformAdmin) return <div className="panel"><h1>Platform admin only</h1><p>This panel is for the QuoteCraft owner account.</p></div>;
  if (!data) return <div className="panel" aria-busy="true"><h1>Admin panel</h1><p>{message || "Loading admin data…"}</p></div>;

  async function toggleRead(msg) {
    await fetch(`/api/admin/messages/${msg.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ read: !msg.read }) });
    load();
  }
  async function removeMsg(msg) {
    if (!window.confirm("Delete this message?")) return;
    await fetch(`/api/admin/messages/${msg.id}`, { method: "DELETE" }); load();
  }
  const s = data.stats;
  return (
    <div className="panel">
      <h1>Admin panel</h1>
      <div className="stats-grid">
        {[["Users", s.users], ["Pro users", s.proUsers], ["Cloud quotes", s.cloudQuotes], ["Unread messages", s.unreadMessages], ["Payment events", s.paymentEvents]]
          .map(([label, value]) => <div key={label} className="stat-card"><span className="stat-value">{value}</span><span className="stat-label">{label}</span></div>)}
      </div>
      <h2>Users &amp; subscriptions</h2>
      <div className="table-wrap"><table className="data-table">
        <thead><tr><th>Name</th><th>Email</th><th>Plan</th><th>Joined</th></tr></thead>
        <tbody>{data.users.map((u) => <tr key={u.id}><td>{u.name}{u.demo ? " (demo)" : ""}</td><td>{u.email}</td><td>{u.pro ? "Pro" : "Free"}</td><td>{new Date(u.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table></div>
      <h2>Payment events</h2>
      {data.paymentEvents.length === 0 ? <p>No payment events yet. Verified Paddle webhooks will appear here.</p> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>Event</th><th>Amount</th><th>When</th></tr></thead>
          <tbody>{data.paymentEvents.map((e) => <tr key={e.id}><td>{e.type}</td><td>{e.amount || "—"}</td><td>{new Date(e.createdAt).toLocaleString()}</td></tr>)}</tbody>
        </table></div>)}
      <h2>Contact messages</h2>
      {data.messages.length === 0 ? <p>No messages yet.</p> : data.messages.map((m) => (
        <article key={m.id} className="info-card">
          <h3>{m.subject} {m.read ? "" : "(unread)"}</h3>
          <p>{m.name} &lt;{m.email}&gt; · {new Date(m.createdAt).toLocaleString()}</p>
          <p>{m.message}</p>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => toggleRead(m)}>{m.read ? "Mark unread" : "Mark read"}</button>{" "}
          <button type="button" className="btn btn-ghost btn-small" onClick={() => removeMsg(m)}>Delete</button>
        </article>
      ))}
      <h2>Email log</h2>
      {data.emailLog.length === 0 ? <p>No emails attempted yet.</p> : (
        <div className="table-wrap"><table className="data-table">
          <thead><tr><th>To</th><th>Subject</th><th>Status</th><th>When</th></tr></thead>
          <tbody>{data.emailLog.map((e) => <tr key={e.id}><td>{e.to}</td><td>{e.subject}</td><td>{e.status}</td><td>{new Date(e.createdAt).toLocaleString()}</td></tr>)}</tbody>
        </table></div>)}
    </div>
  );
}
