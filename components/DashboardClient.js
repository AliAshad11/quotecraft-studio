"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth, isMirror } from "@/components/AuthProvider";
import { quoteTotals, formatMoney } from "@/lib/calculations";

export default function DashboardClient() {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async (q = "") => {
    const res = await fetch(`/api/quotes${q ? `?q=${encodeURIComponent(q)}` : ""}`);
    const data = await res.json();
    if (res.ok) setQuotes(data.quotes); else setMessage(data.error || "Could not load quotes.");
  }, []);
  useEffect(() => { if (user?.pro) load(); }, [user, load]);

  if (isMirror) return <div className="panel"><h1>Dashboard lives on the main site</h1><p>Open <a href="https://quotecraft-studio.vercel.app/dashboard">quotecraft-studio.vercel.app/dashboard</a>.</p></div>;
  if (user === undefined) return <div className="panel skeleton" aria-busy="true"><h1>Dashboard</h1><p>Loading your dashboard…</p></div>;
  if (!user) return <div className="panel"><h1>Log in to see your dashboard</h1><p><Link href="/login">Log in</Link> or <Link href="/signup">sign up free</Link>.</p></div>;

  async function remove(row) {
    if (!window.confirm(`Delete cloud quote for ${row.quote.clientName}?`)) return;
    const res = await fetch(`/api/quotes/${row.id}`, { method: "DELETE" });
    if (res.ok) { setQuotes(quotes.filter((q) => q.id !== row.id)); setMessage("Quote deleted."); }
    else setMessage("Delete failed — please try again.");
  }
  function loadIntoBuilder(row) {
    try {
      const key = "quotecraft-studio-quotes-v1";
      const local = JSON.parse(window.localStorage.getItem(key) || "[]");
      const merged = [row.quote, ...local.filter((q) => q.id !== row.quote.id)];
      window.localStorage.setItem(key, JSON.stringify(merged));
      window.localStorage.setItem("quotecraft-studio-initialized-v1", "1");
    } catch { /* builder still opens */ }
    window.location.href = "/#saved-quotes";
  }

  return (
    <div className="panel">
      <h1>Dashboard</h1>
      <p>Signed in as <strong>{user.name}</strong> ({user.email}) · Plan: <strong>{user.pro ? "Pro" : "Free"}</strong>
        {user.pro && user.planExpiresAt ? ` · renews/ends ${new Date(user.planExpiresAt).toLocaleDateString()}` : ""}</p>
      {!user.pro ? (
        <>
          <p>Cloud sync is a Pro feature: your quotes saved to your account, open on any device, with full history here.</p>
          <p><Link className="btn btn-primary" href="/pricing">Upgrade to Pro</Link>{" "}
          <Link className="btn btn-ghost" href="/#create-quote">Use the free builder</Link></p>
        </>
      ) : (
        <>
          <div className="field">
            <label htmlFor="dash-search">Search cloud quotes</label>
            <input id="dash-search" type="search" value={search} placeholder="Client, project or quote number"
              onChange={(e) => { setSearch(e.target.value); load(e.target.value); }} />
          </div>
          {message ? <p className="form-note" role="status">{message}</p> : null}
          {quotes === null ? <p aria-busy="true">Loading quotes…</p>
            : quotes.length === 0 ? <p>No cloud quotes yet. Build a quote and press Save — Pro syncs it here automatically.</p>
            : (
              <div className="table-wrap"><table className="data-table">
                <thead><tr><th>Quote</th><th>Client</th><th>Project</th><th>Status</th><th>Total</th><th>Updated</th><th>Actions</th></tr></thead>
                <tbody>{quotes.map((row) => {
                  const t = quoteTotals(row.quote.items, row.quote.discountPercent, row.quote.taxPercent, row.quote.advancePercent);
                  return (
                    <tr key={row.id}>
                      <td>{row.quote.quoteNumber || "—"}</td><td>{row.quote.clientName}</td><td>{row.quote.projectTitle}</td>
                      <td>{row.quote.status}</td><td>{formatMoney(t.total, row.quote.currency)}</td>
                      <td>{new Date(row.updatedAt).toLocaleDateString()}</td>
                      <td className="row-actions">
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => loadIntoBuilder(row)}>Open in builder</button>
                        <button type="button" className="btn btn-ghost btn-small" onClick={() => remove(row)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table></div>
            )}
          <p><Link className="btn btn-primary" href="/#create-quote">Create a new quote</Link></p>
        </>
      )}
    </div>
  );
}
