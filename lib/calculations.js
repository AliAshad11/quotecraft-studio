/**
 * Pure quote calculations for QuoteCraft Studio.
 * No DOM, storage or network access here, so every function is unit-testable.
 */

export const SUPPORTED_CURRENCIES = ["USD", "PKR", "EUR", "GBP"];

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
 * Totals for a quote.
 * Discount is applied to the subtotal first, then tax is charged on the
 * discounted amount. Discount is clamped to 0–100%, tax to 0–100%.
 */
export function quoteTotals(items = [], discountPercent = 0, taxPercent = 0) {
  const safeItems = Array.isArray(items) ? items : [];
  const subtotal = roundMoney(
    safeItems.reduce((sum, item) => sum + lineAmount(item), 0),
  );
  const discountRate = clamp(discountPercent, 0, 100);
  const taxRate = clamp(taxPercent, 0, 100);
  const discountAmount = roundMoney((subtotal * discountRate) / 100);
  const taxableAmount = roundMoney(subtotal - discountAmount);
  const taxAmount = roundMoney((taxableAmount * taxRate) / 100);
  const total = roundMoney(taxableAmount + taxAmount);

  return {
    subtotal,
    discountPercent: discountRate,
    discountAmount,
    taxableAmount,
    taxPercent: taxRate,
    taxAmount,
    total,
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

/**
 * Validate a quote before saving, copying or printing.
 * Returns an object of field -> message; an empty object means valid.
 */
export function validateQuote(quote) {
  const errors = {};
  if (!quote || !String(quote.clientName ?? "").trim()) {
    errors.clientName = "Client name is required.";
  }

  const items = Array.isArray(quote?.items) ? quote.items : [];
  if (items.length === 0) {
    errors.items = "Add at least one line item.";
  } else {
    if (!items.some((item) => toFiniteNumber(item.rate) > 0)) {
      errors.items = "At least one line item must have a rate greater than 0.";
    }
    const badQuantity = items.findIndex(
      (item) => toFiniteNumber(item.quantity) < 1,
    );
    if (badQuantity !== -1) {
      errors[`item-quantity-${badQuantity}`] =
        "Quantity must be at least 1.";
    }
  }

  const discount = toFiniteNumber(quote?.discountPercent);
  if (discount < 0 || discount > 100) {
    errors.discountPercent = "Discount must be between 0% and 100%.";
  }
  const tax = toFiniteNumber(quote?.taxPercent);
  if (tax < 0 || tax > 100) {
    errors.taxPercent = "Tax must be between 0% and 100%.";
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
  );
  const lines = [
    `Quote for ${quote.clientName || "Client"}`,
    quote.projectTitle ? `Project: ${quote.projectTitle}` : null,
    quote.validUntil ? `Valid until: ${quote.validUntil}` : null,
    "",
    "Services:",
    ...quote.items.map((item) => {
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

  if (quote.paymentTerms?.trim()) {
    lines.push("", `Payment terms: ${quote.paymentTerms.trim()}`);
  }
  if (quote.notes?.trim()) {
    lines.push(`Notes: ${quote.notes.trim()}`);
  }

  return lines.filter((line) => line !== null).join("\n");
}
