/**
 * Pure quote calculations for QuoteCraft Studio.
 * No DOM, storage or network access here, so every function is unit-testable.
 */

export const SUPPORTED_CURRENCIES = [
  "USD",
  "PKR",
  "EUR",
  "GBP",
  "AED",
  "SAR",
  "INR",
  "BDT",
];

export const QUOTE_STATUSES = ["Draft", "Sent", "Accepted", "Declined"];

/** Stored logo budget: data URLs live in localStorage, so keep them small. */
export const MAX_LOGO_DATA_BYTES = 500 * 1024;
/** Largest source file we will try to downscale into a logo. */
export const MAX_LOGO_SOURCE_BYTES = 8 * 1024 * 1024;

/**
 * Initials for the monogram badge shown when no logo is uploaded:
 * "Studio North Design" -> "SN", "Ali" -> "A", "" -> "Q".
 */
export function businessInitials(name) {
  const words = String(name ?? "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return "Q";
  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/**
 * Validate a chosen logo file before reading it.
 * Returns an error message, or null when the file is acceptable.
 * Oversized-but-reasonable images are downscaled by the caller;
 * only non-images and very large files are rejected here.
 */
export function validateLogoFile(file) {
  if (!file) return "Choose an image file for your logo.";
  if (!String(file.type ?? "").startsWith("image/")) {
    return "Logo must be an image file (PNG, JPG, SVG or WebP).";
  }
  if (!file.size) return "That image file is empty.";
  if (file.size > MAX_LOGO_SOURCE_BYTES) {
    return "Logo image is too large — please choose one under 8 MB.";
  }
  return null;
}

/** Approximate byte size of a base64 data URL. */
export function dataUrlBytes(dataUrl) {
  const value = String(dataUrl ?? "");
  const comma = value.indexOf(",");
  if (comma === -1) return value.length;
  const payload = value.slice(comma + 1);
  if (!value.slice(0, comma).includes(";base64")) {
    return new TextEncoder().encode(decodeURIComponent(payload)).length;
  }
  const padding = payload.endsWith("==") ? 2 : payload.endsWith("=") ? 1 : 0;
  return Math.floor((payload.length * 3) / 4) - padding;
}

function toFiniteNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function roundMoney(value) {
  return Math.round((toFiniteNumber(value) + Number.EPSILON) * 100) / 100;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, toFiniteNumber(value)));
}

/** Amount for a single line item: quantity × rate, rounded to cents. */
export function lineAmount(item) {
  if (!item) return 0;
  const quantity = Math.max(0, toFiniteNumber(item.quantity));
  const rate = Math.max(0, toFiniteNumber(item.rate));
  return roundMoney(quantity * rate);
}

/**
 * Items that belong on the client-facing quote. A freshly added blank row
 * (no service name and no rate) stays in the editor only, so the preview
 * never shows a meaningless "Service $0.00" line.
 */
export function visibleQuoteItems(items = []) {
  const safeItems = Array.isArray(items) ? items : [];
  return safeItems.filter(
    (item) =>
      String(item?.service ?? "").trim() !== "" ||
      String(item?.description ?? "").trim() !== "" ||
      toFiniteNumber(item?.rate) > 0,
  );
}

/**
 * Totals for a quote.
 * Discount is applied to the subtotal first, then tax is charged on the
 * discounted amount. Discount, tax and advance are clamped to 0–100%.
 * The advance is a percentage of the grand total; the balance is the rest.
 */
export function quoteTotals(
  items = [],
  discountPercent = 0,
  taxPercent = 0,
  advancePercent = 0,
) {
  const safeItems = Array.isArray(items) ? items : [];
  const subtotal = roundMoney(
    safeItems.reduce((sum, item) => sum + lineAmount(item), 0),
  );
  const discountRate = clamp(discountPercent, 0, 100);
  const taxRate = clamp(taxPercent, 0, 100);
  const advanceRate = clamp(advancePercent, 0, 100);
  const discountAmount = roundMoney((subtotal * discountRate) / 100);
  const taxableAmount = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney((taxableAmount * taxRate) / 100);
  const total = roundMoney(taxableAmount + taxAmount);
  const advanceAmount = roundMoney((total * advanceRate) / 100);
  const balanceAmount = roundMoney(total - advanceAmount);

  return {
    subtotal,
    discountPercent: discountRate,
    discountAmount,
    taxableAmount,
    taxPercent: taxRate,
    taxAmount,
    total,
    advancePercent: advanceRate,
    advanceAmount,
    balanceAmount,
  };
}

/** Format an amount in one of the supported currencies. */
export function formatMoney(amount, currency = "USD") {
  const safeCurrency = SUPPORTED_CURRENCIES.includes(currency)
    ? currency
    : "USD";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: safeCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(toFiniteNumber(amount));
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * One friendly date format used everywhere: "14 Jan 2027".
 * Accepts an ISO date string (yyyy-mm-dd), a timestamp, or a Date.
 * Returns "" for empty or invalid input.
 */
export function formatDate(value) {
  if (value === null || value === undefined || value === "") return "";
  let year;
  let month;
  let day;
  if (typeof value === "string") {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return "";
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    year = date.getFullYear();
    month = date.getMonth() + 1;
    day = date.getDate();
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/**
 * Next quote number in QC-YYYY-NNN form, based on the highest number
 * already used for that year among the given quotes (or number strings).
 */
export function nextQuoteNumber(quotes = [], year = new Date().getFullYear()) {
  const safeQuotes = Array.isArray(quotes) ? quotes : [];
  const pattern = new RegExp(`^QC-${year}-(\\d+)$`, "i");
  let highest = 0;
  for (const entry of safeQuotes) {
    const value = typeof entry === "string" ? entry : entry?.quoteNumber;
    const match = String(value ?? "").trim().match(pattern);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `QC-${year}-${String(highest + 1).padStart(3, "0")}`;
}

/**
 * Validate a quote before saving, copying or printing.
 * Returns an object of field -> message; an empty object means valid.
 * The same errors drive inline (touched-field) validation in the editor.
 */
export function validateQuote(quote) {
  const errors = {};
  if (!quote || !String(quote.clientName ?? "").trim()) {
    errors.clientName = "Client name is required.";
  }

  const businessEmail = String(quote?.businessEmail ?? "").trim();
  if (businessEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail)) {
    errors.businessEmail = "Enter a valid email address.";
  }

  const items = Array.isArray(quote?.items) ? quote.items : [];
  if (items.length === 0) {
    errors.items = "Add at least one line item.";
  } else {
    if (!items.some((item) => toFiniteNumber(item.rate) > 0)) {
      errors.items = "At least one line item must have a rate greater than 0.";
    }
    items.forEach((item, index) => {
      if (toFiniteNumber(item.quantity) < 1) {
        errors[`item-quantity-${index}`] = "Quantity must be at least 1.";
      }
      if (item.rate !== "" && item.rate !== null && item.rate !== undefined) {
        const rate = Number(item.rate);
        if (!Number.isFinite(rate) || rate < 0) {
          errors[`item-rate-${index}`] = "Rate cannot be negative.";
        }
      }
    });
  }

  const discount = toFiniteNumber(quote?.discountPercent);
  if (discount < 0 || discount > 100) {
    errors.discountPercent = "Discount must be between 0% and 100%.";
  }
  const tax = toFiniteNumber(quote?.taxPercent);
  if (tax < 0 || tax > 100) {
    errors.taxPercent = "Tax must be between 0% and 100%.";
  }
  const advance = toFiniteNumber(quote?.advancePercent);
  if (advance < 0 || advance > 100) {
    errors.advancePercent = "Advance must be between 0% and 100%.";
  }

  return errors;
}

export function isValidQuote(quote) {
  return Object.keys(validateQuote(quote)).length === 0;
}

/** Plain-text summary used by the "Copy summary" action. */
export function buildQuoteSummary(quote) {
  const totals = quoteTotals(
    quote.items,
    quote.discountPercent,
    quote.taxPercent,
    quote.advancePercent,
  );
  const businessLines = [
    quote.businessName?.trim() || null,
    [quote.businessEmail?.trim(), quote.businessPhone?.trim()]
      .filter(Boolean)
      .join(" · ") || null,
  ].filter(Boolean);

  const lines = [
    ...businessLines,
    businessLines.length ? "" : null,
    `Quote${quote.quoteNumber ? ` ${quote.quoteNumber}` : ""} for ${quote.clientName || "Client"}`,
    quote.projectTitle ? `Project: ${quote.projectTitle}` : null,
    quote.issueDate ? `Issued: ${formatDate(quote.issueDate)}` : null,
    quote.validUntil ? `Valid until: ${formatDate(quote.validUntil)}` : null,
    "",
    "Services:",
    ...visibleQuoteItems(quote.items).map((item) => {
      const name = item.service?.trim() || "Service";
      const description = item.description?.trim()
        ? ` — ${item.description.trim()}`
        : "";
      return `- ${name}${description}: ${item.quantity} × ${formatMoney(item.rate, quote.currency)} = ${formatMoney(lineAmount(item), quote.currency)}`;
    }),
    "",
    `Subtotal: ${formatMoney(totals.subtotal, quote.currency)}`,
  ];

  if (totals.discountAmount > 0) {
    lines.push(
      `Discount (${totals.discountPercent}%): -${formatMoney(totals.discountAmount, quote.currency)}`,
    );
  }
  if (totals.taxAmount > 0) {
    lines.push(
      `Tax (${totals.taxPercent}%): ${formatMoney(totals.taxAmount, quote.currency)}`,
    );
  }
  lines.push(`Total: ${formatMoney(totals.total, quote.currency)}`);
  if (totals.advancePercent > 0) {
    lines.push(
      `Advance due (${totals.advancePercent}%): ${formatMoney(totals.advanceAmount, quote.currency)}`,
      `Balance on completion: ${formatMoney(totals.balanceAmount, quote.currency)}`,
    );
  }

  if (quote.paymentTerms?.trim()) {
    lines.push("", `Payment terms: ${quote.paymentTerms.trim()}`);
  }
  if (quote.notes?.trim()) {
    lines.push(`Notes: ${quote.notes.trim()}`);
  }

  return lines.filter((line) => line !== null).join("\n");
}
