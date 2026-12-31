"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import QuoteEditor from "@/components/QuoteEditor";
import QuotePreview from "@/components/QuotePreview";
import SavedQuotes from "@/components/SavedQuotes";
import {
  buildQuoteSummary,
  dataUrlBytes,
  formatMoney,
  MAX_LOGO_DATA_BYTES,
  nextQuoteNumber,
  quoteTotals,
  validateLogoFile,
  validateQuote,
} from "@/lib/calculations";
import {
  createBlankQuote,
  createSampleQuote,
  createSecondSampleQuote,
} from "@/lib/sampleData";

const STORAGE_KEY = "quotecraft-studio-quotes-v1";
const INITIALIZED_KEY = "quotecraft-studio-initialized-v1";
const BUSINESS_KEY = "quotecraft-studio-business-v1";

function makeId(prefix) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function datePlusDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function cloneQuote(quote) {
  return JSON.parse(JSON.stringify(quote));
}

/** Fill in fields added in v2 so quotes saved by v1 keep working. */
function normalizeQuote(saved, index = 0) {
  if (!saved || typeof saved !== "object") return saved;
  return {
    quoteNumber: "",
    status: "Draft",
    businessName: "",
    businessEmail: "",
    businessPhone: "",
    businessLogo: "",
    issueDate: "",
    advancePercent: 0,
    ...saved,
    items: Array.isArray(saved.items) ? saved.items : [],
    _index: index,
  };
}

export default function HomePage() {
  const [quote, setQuote] = useState(createSampleQuote);
  const [savedQuotes, setSavedQuotes] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const totals = useMemo(
    () =>
      quoteTotals(
        quote.items,
        quote.discountPercent,
        quote.taxPercent,
        quote.advancePercent,
      ),
    [quote.items, quote.discountPercent, quote.taxPercent, quote.advancePercent],
  );

  // Inline validation: every error is computed live, but only shown once
  // the field has been touched (or a save/copy/print was attempted).
  const allErrors = useMemo(() => validateQuote(quote), [quote]);
  const visibleErrors = useMemo(() => {
    if (submitAttempted) return allErrors;
    return Object.fromEntries(
      Object.entries(allErrors).filter(([key]) => touched[key]),
    );
  }, [allErrors, touched, submitAttempted]);

  const stats = useMemo(() => {
    const amounts = savedQuotes.map(
      (saved) =>
        quoteTotals(
          saved.items,
          saved.discountPercent,
          saved.taxPercent,
          saved.advancePercent,
        ).total,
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
    const filtered = savedQuotes.filter((saved) => {
      const matchesStatus =
        statusFilter === "All" || (saved.status ?? "Draft") === statusFilter;
      const matchesSearch =
        !term ||
        saved.clientName.toLowerCase().includes(term) ||
        saved.projectTitle.toLowerCase().includes(term) ||
        String(saved.quoteNumber ?? "").toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
    const valueOf = (saved) =>
      quoteTotals(
        saved.items,
        saved.discountPercent,
        saved.taxPercent,
        saved.advancePercent,
      ).total;
    const sorted = [...filtered];
    if (sortBy === "oldest") {
      sorted.sort((a, b) => (a.updatedAt ?? 0) - (b.updatedAt ?? 0));
    } else if (sortBy === "highest") {
      sorted.sort((a, b) => valueOf(b) - valueOf(a));
    } else if (sortBy === "lowest") {
      sorted.sort((a, b) => valueOf(a) - valueOf(b));
    } else {
      sorted.sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
    }
    return sorted;
  }, [savedQuotes, search, statusFilter, sortBy]);

  function showToast(type, message) {
    setToast({ type, message, id: Date.now() });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  }

  // Load saved quotes once. On the very first visit, seed two sample quotes
  // so the stats and saved list are useful straight away. The business
  // details are remembered separately for new quotes.
  useEffect(() => {
    setQuote((current) => ({
      ...current,
      issueDate: current.issueDate || datePlusDays(0),
      validUntil: current.validUntil || datePlusDays(14),
    }));

    try {
      const business = JSON.parse(
        window.localStorage.getItem(BUSINESS_KEY) ?? "null",
      );
      if (business && typeof business === "object") {
        setQuote((current) =>
          current.id === "sample-bright-dental"
            ? current
            : { ...current, ...business },
        );
      }

      if (!window.localStorage.getItem(INITIALIZED_KEY)) {
        const seeded = [createSampleQuote(), createSecondSampleQuote()].map(
          (sample, index) => ({
            ...sample,
            issueDate: datePlusDays(0),
            validUntil: datePlusDays(14),
            updatedAt: Date.now() - index * 1000,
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
      if (Array.isArray(stored)) {
        setSavedQuotes(stored.map((saved, index) => normalizeQuote(saved, index)));
      }
    } catch {
      showToast(
        "error",
        "Saved quotes could not be loaded from this browser, but you can still build and print a quote.",
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function persist(nextSavedQuotes) {
    setSavedQuotes(nextSavedQuotes);
    try {
      const toStore = nextSavedQuotes.map(({ _index, ...saved }) => saved);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
      window.localStorage.setItem(INITIALIZED_KEY, "1");
    } catch {
      showToast(
        "error",
        "This browser blocked local storage, so the quote was kept for this session only.",
      );
    }
  }

  function rememberBusiness(nextQuote) {
    try {
      window.localStorage.setItem(
        BUSINESS_KEY,
        JSON.stringify({
          businessName: nextQuote.businessName ?? "",
          businessEmail: nextQuote.businessEmail ?? "",
          businessPhone: nextQuote.businessPhone ?? "",
          businessLogo: nextQuote.businessLogo ?? "",
        }),
      );
    } catch {
      // Remembering business details is best-effort only.
    }
  }

  function resetValidation() {
    setTouched({});
    setSubmitAttempted(false);
  }

  function handleFieldChange(field, value) {
    setQuote((current) => {
      const next = { ...current, [field]: value };
      if (field.startsWith("business")) rememberBusiness(next);
      return next;
    });
  }

  /**
   * Read an uploaded company logo, downscaling it on a canvas so the
   * stored data URL stays small enough for localStorage (max 512px,
   * then smaller/lower-quality passes until under the byte budget).
   */
  async function handleLogoChange(file) {
    const error = validateLogoFile(file);
    if (error) {
      showToast("error", error);
      return;
    }
    try {
      let dataUrl;
      if (file.type === "image/svg+xml" && file.size <= MAX_LOGO_DATA_BYTES) {
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
      } else {
        const bitmap = await createImageBitmap(file);
        dataUrl = "";
        for (const maxSide of [512, 384, 256]) {
          const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(bitmap.width * scale));
          canvas.height = Math.max(1, Math.round(bitmap.height * scale));
          canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
          dataUrl = canvas.toDataURL("image/png");
          if (dataUrlBytes(dataUrl) > MAX_LOGO_DATA_BYTES) {
            dataUrl = canvas.toDataURL("image/webp", 0.85);
          }
          if (dataUrlBytes(dataUrl) <= MAX_LOGO_DATA_BYTES) break;
        }
        bitmap.close?.();
      }
      if (!dataUrl || dataUrlBytes(dataUrl) > MAX_LOGO_DATA_BYTES) {
        showToast(
          "error",
          "That logo is still too large after resizing — please choose a simpler or smaller image (under 500 KB).",
        );
        return;
      }
      handleFieldChange("businessLogo", dataUrl);
      showToast("success", "Company logo added — it now appears on your quote and PDF.");
    } catch {
      showToast("error", "That logo image could not be read. Try a PNG or JPG file.");
    }
  }

  function handleLogoRemove() {
    handleFieldChange("businessLogo", "");
    showToast("success", "Logo removed — your initials badge is shown instead.");
  }

  function handleItemChange(itemId, field, value) {
    setQuote((current) => ({
      ...current,
      items: current.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    }));
  }

  function handleBlurField(key) {
    setTouched((current) => ({ ...current, [key]: true }));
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
    setSubmitAttempted(true);
    if (Object.keys(allErrors).length > 0) {
      showToast("error", "Please fix the highlighted fields first.");
      return false;
    }
    return true;
  }

  function handleSave() {
    if (!validateOrReport()) return;
    const toSave = { ...cloneQuote(quote), updatedAt: Date.now() };
    delete toSave._index;
    if (!toSave.quoteNumber) {
      toSave.quoteNumber = nextQuoteNumber(savedQuotes);
      setQuote((current) => ({ ...current, quoteNumber: toSave.quoteNumber }));
    }
    const exists = savedQuotes.some((saved) => saved.id === toSave.id);
    persist(
      exists
        ? savedQuotes.map((saved) => (saved.id === toSave.id ? toSave : saved))
        : [toSave, ...savedQuotes],
    );
    showToast(
      "success",
      exists
        ? `Quote ${toSave.quoteNumber} for ${toSave.clientName} updated.`
        : `Quote ${toSave.quoteNumber} for ${toSave.clientName} saved.`,
    );
  }

  function handleNewQuote() {
    const business = {
      businessName: quote.businessName,
      businessEmail: quote.businessEmail,
      businessPhone: quote.businessPhone,
      businessLogo: quote.businessLogo,
    };
    const blank = createBlankQuote(
      makeId("quote"),
      business,
      nextQuoteNumber(savedQuotes),
    );
    blank.issueDate = datePlusDays(0);
    blank.validUntil = datePlusDays(14);
    setQuote(blank);
    resetValidation();
    showToast("success", `New quote ${blank.quoteNumber} started.`);
  }

  function handleLoad(saved) {
    const loaded = normalizeQuote(cloneQuote(saved));
    delete loaded._index;
    setQuote(loaded);
    rememberBusiness(loaded);
    resetValidation();
    showToast("success", `Loaded quote for ${saved.clientName}.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDuplicate(saved) {
    const copy = normalizeQuote(cloneQuote(saved));
    delete copy._index;
    copy.id = makeId("quote");
    copy.quoteNumber = nextQuoteNumber(savedQuotes);
    copy.status = "Draft";
    copy.issueDate = datePlusDays(0);
    copy.projectTitle = copy.projectTitle
      ? `${copy.projectTitle} (copy)`
      : "Copied quote";
    copy.items = copy.items.map((item) => ({ ...item, id: makeId("item") }));
    copy.updatedAt = Date.now();
    persist([copy, ...savedQuotes]);
    setQuote(cloneQuote(copy));
    resetValidation();
    showToast(
      "success",
      `Duplicated as ${copy.quoteNumber} for ${copy.clientName} — edit and save it.`,
    );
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
    showToast("success", `Deleted quote for ${saved.clientName || "client"}.`);
  }

  async function handleCopy() {
    if (!validateOrReport()) return;
    const summary = buildQuoteSummary(quote);
    try {
      await navigator.clipboard.writeText(summary);
      showToast("success", "Quote summary copied to your clipboard.");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = summary;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(textarea);
      showToast(
        copied ? "success" : "error",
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
    <>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="#top" aria-label="QuoteCraft Studio home">
            <svg
              className="brand-mark"
              viewBox="0 0 52 52"
              role="img"
              aria-hidden="true"
              focusable="false"
            >
              <defs>
                <linearGradient id="brand-gradient" x1="0" y1="0" x2="52" y2="52" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#7c3aed" />
                  <stop offset="0.55" stopColor="#6d28d9" />
                  <stop offset="1" stopColor="#0d9488" />
                </linearGradient>
              </defs>
              <rect width="52" height="52" rx="14" fill="url(#brand-gradient)" />
              <path
                d="M17 13h13l7 7v19a2 2 0 0 1-2 2H17a2 2 0 0 1-2-2V15a2 2 0 0 1 2-2Z"
                fill="#ffffff"
                opacity="0.96"
              />
              <path d="M30 13v7h7" fill="#ddd0fb" />
              <path
                d="M20 27h12M20 32h8"
                stroke="#6d28d9"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="m29.5 35.5 2.4 2.4 4.6-5"
                fill="none"
                stroke="#0f766e"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="brand-text">
              <span className="brand-name">QuoteCraft Studio</span>
              <span className="tagline">
                Beautiful, professional quotes in minutes
              </span>
            </span>
          </a>

          <nav className="site-nav" aria-label="Main navigation">
            <a href="#create-quote">Create quote</a>
            <a href="#saved-quotes">Saved quotes</a>
            <a
              href="https://github.com/AliAshad11/quotecraft-studio"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <span className="free-badge">Free · No sign-up</span>
          </nav>
        </div>
      </header>

      <div className="shell" id="top">
        <div className="page-intro">
          <h1>Make a beautiful, professional quote in minutes</h1>
          <p>
            Fill in your details, watch the quote update live, then save, copy
            or print it as a polished PDF — free, with no sign-up. Your
            quotes stay in your browser; nothing is uploaded anywhere.
          </p>
        </div>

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

      <main className="layout">
        <QuoteEditor
          quote={quote}
          errors={visibleErrors}
          onFieldChange={handleFieldChange}
          onItemChange={handleItemChange}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onNewQuote={handleNewQuote}
          onBlurField={handleBlurField}
          onLogoChange={handleLogoChange}
          onLogoRemove={handleLogoRemove}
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
        statusFilter={statusFilter}
        sortBy={sortBy}
        activeId={quote.id}
        onSearchChange={setSearch}
        onStatusFilterChange={setStatusFilter}
        onSortChange={setSortBy}
        onLoad={handleLoad}
        onDuplicate={handleDuplicate}
        onDelete={handleDelete}
      />

      </div>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="footer-brand">
            <p className="footer-name">QuoteCraft Studio</p>
            <p className="footer-desc">
              A free, friendly quote and proposal builder for freelancers and
              small businesses. Your quotes stay in your browser — nothing is
              uploaded anywhere.
            </p>
          </div>

          <nav className="footer-col" aria-label="Product">
            <p className="footer-heading">Product</p>
            <a href="#create-quote">Create a quote</a>
            <a href="#saved-quotes">Saved quotes</a>
            <a href="https://quotecraft-studio.vercel.app">Live app</a>
            <a href="https://aliashad11.github.io/quotecraft-studio/">
              GitHub Pages mirror
            </a>
          </nav>

          <nav className="footer-col" aria-label="Open source">
            <p className="footer-heading">Open source</p>
            <a
              href="https://github.com/AliAshad11/quotecraft-studio"
              target="_blank"
              rel="noreferrer"
            >
              GitHub repository
            </a>
            <a
              href="https://github.com/AliAshad11/quotecraft-studio/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noreferrer"
            >
              Contribute
            </a>
            <a
              href="https://github.com/AliAshad11/quotecraft-studio/issues"
              target="_blank"
              rel="noreferrer"
            >
              Report an issue
            </a>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} QuoteCraft Studio · Open source
            under the MIT License
          </p>
          <p>
            Built by{" "}
            <a
              href="https://github.com/AliAshad11"
              target="_blank"
              rel="noreferrer"
            >
              Ali Ashhad
            </a>
          </p>
        </div>
      </footer>

      {toast ? (
        <div
          key={toast.id}
          className={`toast toast-${toast.type}`}
          role={toast.type === "error" ? "alert" : "status"}
          aria-live={toast.type === "error" ? "assertive" : "polite"}
        >
          <span className="toast-icon" aria-hidden="true">
            {toast.type === "error" ? "!" : "✓"}
          </span>
          <p>{toast.message}</p>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss message"
            onClick={() => setToast(null)}
          >
            ×
          </button>
        </div>
      ) : null}
    </>
  );
}
