import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildQuoteSummary,
  formatMoney,
  isValidQuote,
  lineAmount,
  quoteTotals,
  validateQuote,
} from "../lib/calculations.js";

describe("lineAmount", () => {
  it("multiplies quantity by rate", () => {
    assert.equal(lineAmount({ quantity: 3, rate: 50 }), 150);
  });

  it("rounds to cents", () => {
    assert.equal(lineAmount({ quantity: 3, rate: 33.333 }), 100);
  });

  it("treats missing or invalid values as zero", () => {
    assert.equal(lineAmount({}), 0);
    assert.equal(lineAmount({ quantity: "x", rate: 10 }), 0);
    assert.equal(lineAmount(null), 0);
  });

  it("never returns a negative amount", () => {
    assert.equal(lineAmount({ quantity: -2, rate: 50 }), 0);
    assert.equal(lineAmount({ quantity: 2, rate: -50 }), 0);
  });
});

describe("quoteTotals", () => {
  const items = [
    { quantity: 1, rate: 800 },
    { quantity: 2, rate: 100 },
  ];

  it("sums line items into the subtotal", () => {
    const totals = quoteTotals(items, 0, 0);
    assert.equal(totals.subtotal, 1000);
    assert.equal(totals.total, 1000);
  });

  it("applies discount before tax", () => {
    const totals = quoteTotals(items, 10, 5);
    assert.equal(totals.discountAmount, 100);
    assert.equal(totals.taxableAmount, 900);
    assert.equal(totals.taxAmount, 45);
    assert.equal(totals.total, 945);
  });

  it("clamps discount and tax percentages", () => {
    const totals = quoteTotals(items, 250, -10);
    assert.equal(totals.discountPercent, 100);
    assert.equal(totals.taxPercent, 0);
    assert.equal(totals.total, 0);
  });

  it("handles an empty quote", () => {
    const totals = quoteTotals([], 10, 10);
    assert.equal(totals.subtotal, 0);
    assert.equal(totals.total, 0);
  });
});

describe("formatMoney", () => {
  it("formats USD with a dollar sign and two decimals", () => {
    assert.equal(formatMoney(1234.5, "USD"), "$1,234.50");
  });

  it("formats the other supported currencies", () => {
    assert.match(formatMoney(1000, "PKR"), /1,000\.00/);
    assert.match(formatMoney(1000, "EUR"), /€1,000\.00/);
    assert.match(formatMoney(1000, "GBP"), /£1,000\.00/);
  });

  it("falls back to USD for an unsupported currency", () => {
    assert.equal(formatMoney(10, "XYZ"), "$10.00");
  });
});

describe("validateQuote", () => {
  const valid = {
    clientName: "Bright Dental Clinic",
    items: [{ service: "Design", quantity: 1, rate: 500 }],
    discountPercent: 0,
    taxPercent: 0,
  };

  it("accepts a valid quote", () => {
    assert.deepEqual(validateQuote(valid), {});
    assert.equal(isValidQuote(valid), true);
  });

  it("requires a client name", () => {
    const errors = validateQuote({ ...valid, clientName: "  " });
    assert.match(errors.clientName, /required/);
  });

  it("requires at least one line item with a rate above zero", () => {
    assert.match(validateQuote({ ...valid, items: [] }).items, /at least one/);
    const zeroRate = validateQuote({
      ...valid,
      items: [{ service: "Free", quantity: 1, rate: 0 }],
    });
    assert.match(zeroRate.items, /rate greater than 0/);
  });

  it("requires every quantity to be at least 1", () => {
    const errors = validateQuote({
      ...valid,
      items: [{ service: "Design", quantity: 0, rate: 500 }],
    });
    assert.match(errors["item-quantity-0"], /at least 1/);
  });
});

describe("buildQuoteSummary", () => {
  it("includes client, services and the grand total", () => {
    const summary = buildQuoteSummary({
      clientName: "Bright Dental Clinic",
      projectTitle: "Website redesign",
      currency: "USD",
      validUntil: "2027-01-14",
      paymentTerms: "50% upfront",
      notes: "",
      discountPercent: 10,
      taxPercent: 0,
      items: [{ service: "Design", description: "Homepage", quantity: 1, rate: 1000 }],
    });
    assert.match(summary, /Quote for Bright Dental Clinic/);
    assert.match(summary, /Design — Homepage/);
    assert.match(summary, /Total: \$900\.00/);
    assert.match(summary, /Payment terms: 50% upfront/);
  });
});
