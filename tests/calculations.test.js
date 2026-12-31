import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  buildQuoteSummary,
  businessInitials,
  dataUrlBytes,
  formatDate,
  formatMoney,
  isValidQuote,
  lineAmount,
  nextQuoteNumber,
  quoteTotals,
  validateLogoFile,
  validateQuote,
  visibleQuoteItems,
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

describe("quoteTotals advance payment", () => {
  const items = [{ quantity: 1, rate: 1000 }];

  it("splits the total into advance due and balance", () => {
    const totals = quoteTotals(items, 10, 0, 50);
    assert.equal(totals.total, 900);
    assert.equal(totals.advancePercent, 50);
    assert.equal(totals.advanceAmount, 450);
    assert.equal(totals.balanceAmount, 450);
  });

  it("advance and balance always add back to the total", () => {
    const totals = quoteTotals([{ quantity: 3, rate: 33.33 }], 0, 5, 40);
    assert.equal(
      Math.round((totals.advanceAmount + totals.balanceAmount) * 100),
      Math.round(totals.total * 100),
    );
  });

  it("defaults to no advance and clamps the percentage", () => {
    assert.equal(quoteTotals(items, 0, 0).advanceAmount, 0);
    assert.equal(quoteTotals(items, 0, 0).balanceAmount, 1000);
    const clamped = quoteTotals(items, 0, 0, 150);
    assert.equal(clamped.advancePercent, 100);
    assert.equal(clamped.balanceAmount, 0);
  });
});

describe("formatMoney new currencies", () => {
  it("formats AED, SAR, INR and BDT", () => {
    assert.match(formatMoney(1000, "AED"), /1,000\.00/);
    assert.match(formatMoney(1000, "SAR"), /1,000\.00/);
    assert.match(formatMoney(1000, "INR"), /₹1,000\.00/);
    assert.match(formatMoney(1000, "BDT"), /1,000\.00/);
  });
});

describe("formatDate", () => {
  it("formats ISO dates in one friendly style", () => {
    assert.equal(formatDate("2027-01-14"), "14 Jan 2027");
    assert.equal(formatDate("2026-12-31"), "31 Dec 2026");
    assert.equal(formatDate("2027-02-03"), "3 Feb 2027");
  });

  it("formats timestamps and returns empty for invalid input", () => {
    assert.equal(formatDate(new Date(2027, 0, 14).getTime()), "14 Jan 2027");
    assert.equal(formatDate(""), "");
    assert.equal(formatDate(null), "");
    assert.equal(formatDate("not-a-date"), "");
  });
});

describe("nextQuoteNumber", () => {
  it("starts at 001 when there are no quotes", () => {
    assert.equal(nextQuoteNumber([], 2026), "QC-2026-001");
  });

  it("increments past the highest number for the year", () => {
    const quotes = [
      { quoteNumber: "QC-2026-001" },
      { quoteNumber: "QC-2026-009" },
      { quoteNumber: "QC-2025-050" },
      { quoteNumber: "custom-number" },
      {},
    ];
    assert.equal(nextQuoteNumber(quotes, 2026), "QC-2026-010");
    assert.equal(nextQuoteNumber(quotes, 2027), "QC-2027-001");
  });
});

describe("visibleQuoteItems", () => {
  it("hides blank unnamed zero rows from the client preview", () => {
    const items = [
      { service: "Design", description: "", quantity: 1, rate: 500 },
      { service: "", description: "", quantity: 1, rate: "" },
      { service: "  ", description: "", quantity: 1, rate: 0 },
    ];
    assert.equal(visibleQuoteItems(items).length, 1);
  });

  it("keeps rows with a description or a rate", () => {
    const items = [
      { service: "", description: "Consultation call", quantity: 1, rate: 0 },
      { service: "", description: "", quantity: 1, rate: 100 },
    ];
    assert.equal(visibleQuoteItems(items).length, 2);
  });
});

describe("validateQuote new fields", () => {
  const valid = {
    clientName: "Bright Dental Clinic",
    items: [{ service: "Design", quantity: 1, rate: 500 }],
    discountPercent: 0,
    taxPercent: 0,
    advancePercent: 50,
  };

  it("accepts a valid advance percentage", () => {
    assert.deepEqual(validateQuote(valid), {});
  });

  it("rejects an advance outside 0-100", () => {
    assert.match(
      validateQuote({ ...valid, advancePercent: 120 }).advancePercent,
      /between 0% and 100%/,
    );
  });

  it("rejects a negative rate and a bad business email", () => {
    const errors = validateQuote({
      ...valid,
      businessEmail: "not-an-email",
      items: [{ service: "Design", quantity: 1, rate: -5 }],
    });
    assert.match(errors["item-rate-0"], /negative/);
    assert.match(errors.businessEmail, /valid email/);
  });
});

describe("buildQuoteSummary v2", () => {
  it("includes business, quote number, friendly dates and advance split", () => {
    const summary = buildQuoteSummary({
      businessName: "Studio North Design",
      businessEmail: "hello@studionorth.example",
      businessPhone: "+1 555 010 2030",
      quoteNumber: "QC-2026-001",
      clientName: "Bright Dental Clinic",
      projectTitle: "Website redesign",
      currency: "USD",
      issueDate: "2026-12-31",
      validUntil: "2027-01-14",
      paymentTerms: "50% advance",
      notes: "",
      discountPercent: 10,
      taxPercent: 0,
      advancePercent: 50,
      items: [
        { service: "Design", description: "Homepage", quantity: 1, rate: 1000 },
        { service: "", description: "", quantity: 1, rate: "" },
      ],
    });
    assert.match(summary, /Studio North Design/);
    assert.match(summary, /Quote QC-2026-001 for Bright Dental Clinic/);
    assert.match(summary, /Valid until: 14 Jan 2027/);
    assert.match(summary, /Total: \$900\.00/);
    assert.match(summary, /Advance due \(50%\): \$450\.00/);
    assert.match(summary, /Balance on completion: \$450\.00/);
    assert.doesNotMatch(summary, /Service:/);
  });
});

describe("business logo helpers", () => {
  it("derives monogram initials from the business name", () => {
    assert.equal(businessInitials("Studio North Design"), "SN");
    assert.equal(businessInitials("RH Tech"), "RT");
    assert.equal(businessInitials("Ali"), "A");
    assert.equal(businessInitials("  rh-tech solutions "), "RT");
    assert.equal(businessInitials(""), "Q");
    assert.equal(businessInitials(null), "Q");
  });

  it("accepts reasonable image files and rejects the rest", () => {
    assert.equal(validateLogoFile({ type: "image/png", size: 120_000 }), null);
    assert.equal(validateLogoFile({ type: "image/svg+xml", size: 4_000 }), null);
    assert.match(validateLogoFile(null), /Choose an image/);
    assert.match(
      validateLogoFile({ type: "application/pdf", size: 10_000 }),
      /must be an image/,
    );
    assert.match(validateLogoFile({ type: "image/png", size: 0 }), /empty/);
    assert.match(
      validateLogoFile({ type: "image/png", size: 9 * 1024 * 1024 }),
      /under 8 MB/,
    );
  });

  it("estimates data URL byte size", () => {
    // "hello" base64-encoded is 8 chars -> 5 bytes.
    assert.equal(dataUrlBytes("data:image/png;base64,aGVsbG8="), 5);
    assert.equal(dataUrlBytes("data:image/svg+xml,%3Csvg%3E"), 5);
    assert.equal(dataUrlBytes(""), 0);
  });
});
