"use client";

import { useEffect, useMemo, useState } from "react";

import QuoteEditor from "@/components/QuoteEditor";
import QuotePreview from "@/components/QuotePreview";
import SavedQuotes from "@/components/SavedQuotes";
import {
  buildQuoteSummary,
  formatMoney,
  quoteTotals,
  validateQuote,
} from "@/lib/calculations";
import {
  createBlankQuote,
  createSampleQuote,
  createSecondSampleQuote,
} from "@/lib/sampleData";

const STORAGE_KEY = "quotecraft-studio-quotes-v1";
const INITIALIZED_KEY = "quotecraft-studio-initialized-v1";

function makeId(prefix) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function datePlusDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function cloneQuote(quote) {
  return JSON.parse(JSON.stringify(quote));
}

export default function HomePage() {
  const [quote, setQuote] = useState(createSampleQuote);
  const [savedQuotes, setSavedQuotes] = useState([]);
  const [search, setSearch] = useState("");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("");

  const totals = useMemo(
    () => quoteTotals(quote.items, quote.discountPercent, quote.taxPercent),
    [quote.items, quote.discountPercent, quote.taxPercent],
  );

  const stats = useMemo(() => {
    const amounts = savedQuotes.map(
      (saved) =>
        quoteTotals(saved.items, saved.discountPercent, saved.taxPercent)
          .total,
    );
    const totalValue = amounts.reduce((sum, amount) => sum + amount, 0);
    const currencies = [...new Set(savedQuotes.map((saved) => saved.currency))];
    const mixedCurrencies = currencies.length > 1;
    const displayCurrency = currencies[0] ?? "USD";
    const formatStat = (amount) =>
      mixedCurrencies
        ? amount.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : formatMoney(amount, displayCurrency);
    return {
      count: savedQuotes.length,
      totalValue: formatStat(totalValue),
      average: formatStat(savedQuotes.length ? totalValue / savedQuotes.length : 0),
      mixedCurrencies,
    };
  }, [savedQuotes]);

  const visibleQuotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return savedQuotes;
    return savedQuotes.filter(
      (saved) =>
        saved.clientName.toLowerCase().includes(term) ||
        saved.projectTitle.toLowerCase().includes(term),
    );
  }, [savedQuotes, search]);

  // Load saved quotes once. On the very first visit, seed two sample quotes
  // so the stats and saved list are useful straight away.
  useEffect(() => {
    setQuote((current) =>
      current.validUntil
        ? current
        : { ...current, validUntil: datePlusDays(14) },
    );

    try {
      if (!window.localStorage.getItem(INITIALIZED_KEY)) {
        const seeded = [createSampleQuote(), createSecondSampleQuote()].map(
          (sample) => ({
            ...sample,
            validUntil: datePlusDays(14),
            updatedAt: Date.now(),
          }),
        );
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        window.localStorage.setItem(INITIALIZED_KEY, "1");
        setSavedQuotes(seeded);
        return;
      }
      const stored = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) ?? "[]",
      );
      if (Array.isArray(stored)) setSavedQuotes(stored);
    } catch {
      setStatus(
        "Saved quotes could not be loaded from this browser, but you can still build and print a quote.",
      );
    }
  }, []);

  function persist(nextSavedQuotes) {
    setSavedQuotes(nextSavedQuotes);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSavedQuotes));
      window.localStorage.setItem(INITIALIZED_KEY, "1");
    } catch {
      setStatus(
        "This browser blocked local storage, so the quote was kept for this session only.",
      );
    }
  }

  function handleFieldChange(field, value) {
    setQuote((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setStatus("");
  }

  function handleItemChange(itemId, field, value) {
    setQuote((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    }));
    setStatus("");
  }

  function handleAddItem() {
    setQuote((current) => ({
      ...current,
      items: [
        ...current.items,
        {
          id: makeId("item"),
          service: "",
          description: "",
          quantity: 1,
          rate: "",
        },
      ],
    }));
  }

  function handleRemoveItem(itemId) {
    setQuote((current) => ({
      ...current,
      items: current.items.filter((item) => item.id !== itemId),
    }));
  }

  function validateOrReport() {
    const nextErrors = validateQuote(quote);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatus("Please fix the highlighted fields first.");
      return false;
    }
    return true;
  }

  function handleSave() {
    if (!validateOrReport()) return;
    const toSave = { ...cloneQuote(quote), updatedAt: Date.now() };
    const exists = savedQuotes.some((saved) => saved.id === toSave.id);
    persist(
      exists
        ? savedQuotes.map((saved) => (saved.id === toSave.id ? toSave : saved))
        : [toSave, ...savedQuotes],
    );
    setStatus(
      exists
        ? `Quote for ${toSave.clientName} updated.`
        : `Quote for ${toSave.clientName} saved.`,
    );
  }

  function handleNewQuote() {
    const blank = createBlankQuote(makeId("quote"));
    blank.validUntil = datePlusDays(14);
    setQuote(blank);
    setErrors({});
    setStatus("New blank quote started.");
  }

  function handleLoad(saved) {
    setQuote(cloneQuote(saved));
    setErrors({});
    setStatus(`Loaded quote for ${saved.clientName}.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDuplicate(saved) {
    const copy = cloneQuote(saved);
    copy.id = makeId("quote");
    copy.projectTitle = copy.projectTitle
      ? `${copy.projectTitle} (copy)`
      : "Copied quote";
    copy.items = copy.items.map((item) => ({ ...item, id: makeId("item") }));
    copy.updatedAt = Date.now();
    persist([copy, ...savedQuotes]);
    setQuote(cloneQuote(copy));
    setErrors({});
    setStatus(`Duplicated quote for ${copy.clientName} — edit and save it.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(saved) {
    if (
      !window.confirm(
        `Delete the saved quote for ${saved.clientName || "this client"}? This cannot be undone.`,
      )
    ) {
      return;
    }
    persist(savedQuotes.filter((item) => item.id !== saved.id));
    setStatus(`Deleted quote for ${saved.clientName || "client"}.`);
  }

  async function handleCopy() {
    if (!validateOrReport()) return;
    const summary = buildQuoteSummary(quote);
    try {
      await navigator.clipboard.writeText(summary);
      setStatus("Quote summary copied to your clipboard.");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = summary;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      setStatus(
        copied
          ? "Quote summary copied to your clipboard."
          : "Copy failed in this browser — use Print / PDF instead.",
      );
    }
  }

  function handlePrint() {
    if (!validateOrReport()) return;
    window.print();
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            Q
          </span>
          <div>
            <h1>QuoteCraft Studio</h1>
            <p className="tagline">
              Freelance quotes &amp; proposals — built, saved and sent in minutes.
            </p>
          </div>
        </div>
      </header>

      <section className="stats-grid" aria-label="Quote statistics">
        <div className="stat-card">
          <span className="stat-value">{stats.count}</span>
          <span className="stat-label">Saved quotes</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.totalValue}</span>
          <span className="stat-label">
            Total quoted value{stats.mixedCurrencies ? " (mixed currencies)" : ""}
          </span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.average}</span>
          <span className="stat-label">
            Average quote{stats.mixedCurrencies ? " (mixed currencies)" : ""}
          </span>
        </div>
      </section>

      {status ? (
        <p className="status" role="status" aria-live="polite">
          {status}
        </p>
      ) : null}

      <main className="layout">
        <QuoteEditor
          quote={quote}
          errors={errors}
          onFieldChange={handleFieldChange}
          onItemChange={handleItemChange}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onNewQuote={handleNewQuote}
        />
        <QuotePreview
          quote={quote}
          totals={totals}
          onSave={handleSave}
          onCopy={handleCopy}
          onPrint={handlePrint}
        />
      </main>

      <SavedQuotes
        quotes={visibleQuotes}
        totalCount={savedQuotes.length}
        search={search}
        activeId={quote.id}
        onSearchChange={setSearch}
        onLoad={handleLoad}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />

      <footer className="app-footer">
        <p>
          Your quotes stay in your browser — nothing is uploaded anywhere.
        </p>
      </footer>
    </div>
  );
}
