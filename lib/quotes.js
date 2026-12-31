import { clean } from "./validate.js";
import { SUPPORTED_CURRENCIES, QUOTE_STATUSES } from "./calculations.js";

// Server-side sanitisation of a quote document before it is stored.
export function sanitiseQuote(input = {}) {
  const errors = {};
  const num = (v, max = 100) => Math.min(max, Math.max(0, Number(v) || 0));
  const quote = {
    id: clean(input.id, 80),
    quoteNumber: clean(input.quoteNumber, 40),
    status: QUOTE_STATUSES.includes(input.status) ? input.status : "Draft",
    businessName: clean(input.businessName, 120),
    businessEmail: clean(input.businessEmail, 120),
    businessPhone: clean(input.businessPhone, 40),
    businessLogo: typeof input.businessLogo === "string" && input.businessLogo.length <= 700_000 && input.businessLogo.startsWith("data:image/") ? input.businessLogo : "",
    clientName: clean(input.clientName, 120),
    projectTitle: clean(input.projectTitle, 160),
    currency: SUPPORTED_CURRENCIES.includes(input.currency) ? input.currency : "USD",
    issueDate: clean(input.issueDate, 20),
    validUntil: clean(input.validUntil, 20),
    paymentTerms: clean(input.paymentTerms, 500),
    notes: clean(input.notes, 1000),
    discountPercent: num(input.discountPercent),
    taxPercent: num(input.taxPercent),
    advancePercent: num(input.advancePercent),
    items: (Array.isArray(input.items) ? input.items.slice(0, 100) : []).map((item, i) => ({
      id: clean(item?.id, 80) || `item-${i + 1}`,
      service: clean(item?.service, 160),
      description: clean(item?.description, 500),
      quantity: Math.min(100000, Math.max(0, Number(item?.quantity) || 0)),
      rate: Math.min(1e9, Math.max(0, Number(item?.rate) || 0)),
    })),
  };
  if (!quote.clientName) errors.clientName = "Client name is required.";
  if (!quote.items.length) errors.items = "Add at least one service.";
  return { quote, errors };
}
