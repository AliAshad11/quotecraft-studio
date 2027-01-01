import {
  businessInitials,
  formatMoney,
  lineAmount,
  QUOTE_STATUSES,
  SUPPORTED_CURRENCIES,
} from "@/lib/calculations";

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p className="error-text" id={id} role="alert">
      {message}
    </p>
  );
}

export default function QuoteEditor({
  quote,
  errors,
  onFieldChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onNewQuote,
  onBlurField,
  onLogoChange,
  onLogoRemove,
}) {
  const blur = (key) => () => onBlurField?.(key);

  return (
    <section className="panel editor-panel" id="create-quote" aria-labelledby="editor-heading">
      <div className="panel-head">
        <div>
          <h2 id="editor-heading">Quote details</h2>
          <p>Just fill this in step by step — your quote on the right updates as you type. Nothing is uploaded; everything stays in your browser.</p>
        </div>
        {onNewQuote ? (
          <button type="button" className="btn btn-ghost" onClick={onNewQuote}>
            + New quote
          </button>
        ) : null}
      </div>

      <h3 className="section-heading">1 · Your business</h3>
      <div className="field-grid">
        <div className="field">
          <label htmlFor="business-name">Business / your name</label>
          <input
            id="business-name"
            type="text"
            autoComplete="organization"
            placeholder="e.g. Studio North Design"
            value={quote.businessName ?? ""}
            onChange={(event) => onFieldChange("businessName", event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="business-phone">Phone / WhatsApp</label>
          <input
            id="business-phone"
            type="tel"
            autoComplete="tel"
            placeholder="e.g. +92 300 1234567"
            value={quote.businessPhone ?? ""}
            onChange={(event) => onFieldChange("businessPhone", event.target.value)}
          />
        </div>
        <div className="field field-wide">
          <label htmlFor="business-email">Email</label>
          <input
            id="business-email"
            type="email"
            autoComplete="email"
            placeholder="e.g. hello@yourstudio.com"
            value={quote.businessEmail ?? ""}
            aria-invalid={Boolean(errors.businessEmail)}
            aria-describedby={errors.businessEmail ? "business-email-error" : undefined}
            onChange={(event) => onFieldChange("businessEmail", event.target.value)}
            onBlur={blur("businessEmail")}
          />
          <FieldError id="business-email-error" message={errors.businessEmail} />
        </div>
        <div className="field field-wide">
          <span className="field-label" id="business-logo-label">
            Company logo
          </span>
          <div className="logo-upload">
            {quote.businessLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="logo-thumb"
                width={160}
                height={56}
                src={quote.businessLogo}
                alt="Your company logo"
              />
            ) : (
              <span className="logo-monogram" aria-hidden="true">
                {businessInitials(quote.businessName)}
              </span>
            )}
            <div className="logo-upload-actions">
              <label className="btn btn-ghost btn-small logo-upload-btn">
                {quote.businessLogo ? "Change logo" : "Upload logo"}
                <input
                  id="business-logo"
                  type="file"
                  accept="image/*"
                  aria-labelledby="business-logo-label"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (file) onLogoChange?.(file);
                  }}
                />
              </label>
              {quote.businessLogo ? (
                <button
                  type="button"
                  className="btn btn-danger btn-small"
                  onClick={onLogoRemove}
                >
                  Remove
                </button>
              ) : null}
              <p className="logo-hint">
                {quote.businessLogo
                  ? "Shown beside your company name on the quote and PDF."
                  : "No logo yet — an initials badge is shown. Upload your logo and it appears on the quote and PDF."}
              </p>
            </div>
          </div>
        </div>
      </div>

      <h3 className="section-heading">2 · Client &amp; project</h3>
      <div className="field-grid">
        <div className="field">
          <label htmlFor="client-name">Client name *</label>
          <input
            id="client-name"
            type="text"
            autoComplete="organization"
            placeholder="e.g. Bright Dental Clinic"
            value={quote.clientName}
            aria-invalid={Boolean(errors.clientName)}
            aria-describedby={errors.clientName ? "client-name-error" : undefined}
            onChange={(event) => onFieldChange("clientName", event.target.value)}
            onBlur={blur("clientName")}
          />
          <FieldError id="client-name-error" message={errors.clientName} />
        </div>

        <div className="field">
          <label htmlFor="project-title">Project title</label>
          <input
            id="project-title"
            type="text"
            placeholder="e.g. Website redesign & online booking"
            value={quote.projectTitle}
            onChange={(event) => onFieldChange("projectTitle", event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="quote-number">Quote number</label>
          <input
            id="quote-number"
            type="text"
            placeholder="QC-2026-001"
            value={quote.quoteNumber ?? ""}
            onChange={(event) => onFieldChange("quoteNumber", event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="quote-status">Status</label>
          <select
            id="quote-status"
            value={quote.status ?? "Draft"}
            onChange={(event) => onFieldChange("status", event.target.value)}
          >
            {QUOTE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="currency">Currency</label>
          <select
            id="currency"
            value={quote.currency}
            onChange={(event) => onFieldChange("currency", event.target.value)}
          >
            {SUPPORTED_CURRENCIES.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="issue-date">Issue date</label>
          <input
            id="issue-date"
            type="date"
            value={quote.issueDate ?? ""}
            onChange={(event) => onFieldChange("issueDate", event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="valid-until">Valid until</label>
          <input
            id="valid-until"
            type="date"
            value={quote.validUntil}
            onChange={(event) => onFieldChange("validUntil", event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="payment-terms">Payment terms</label>
          <input
            id="payment-terms"
            type="text"
            placeholder="e.g. 50% advance, balance on launch"
            value={quote.paymentTerms}
            onChange={(event) => onFieldChange("paymentTerms", event.target.value)}
          />
        </div>

        <div className="field field-wide">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            rows={3}
            placeholder="Anything the client should know — revisions, timelines, what they need to supply…"
            value={quote.notes}
            onChange={(event) => onFieldChange("notes", event.target.value)}
          />
        </div>
      </div>

      <div className="items-head">
        <h3>3 · Services &amp; prices</h3>
        <button type="button" className="btn btn-ghost btn-small" onClick={onAddItem}>
          + Add service
        </button>
      </div>
      {errors.items ? (
        <p className="error-text" role="alert">
          {errors.items}
        </p>
      ) : null}

      <div className="items">
        {quote.items.map((item, index) => {
          const quantityError = errors[`item-quantity-${index}`];
          const rateError = errors[`item-rate-${index}`];
          return (
            <div className="item-row" key={item.id}>
              <div className="field item-service">
                <label htmlFor={`service-${item.id}`}>Service {index + 1}</label>
                <input
                  id={`service-${item.id}`}
                  type="text"
                  placeholder="e.g. Website design"
                  value={item.service}
                  onChange={(event) =>
                    onItemChange(item.id, "service", event.target.value)
                  }
                />
              </div>
              <div className="field item-description">
                <label htmlFor={`description-${item.id}`}>Description</label>
                <textarea
                  id={`description-${item.id}`}
                  rows={2}
                  placeholder="What is included? Write as much detail as the client needs."
                  value={item.description}
                  onChange={(event) =>
                    onItemChange(item.id, "description", event.target.value)
                  }
                />
              </div>
              <div className="field item-qty">
                <label htmlFor={`quantity-${item.id}`}>Qty</label>
                <input
                  id={`quantity-${item.id}`}
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={item.quantity}
                  aria-invalid={Boolean(quantityError)}
                  aria-describedby={
                    quantityError ? `quantity-error-${item.id}` : undefined
                  }
                  onChange={(event) =>
                    onItemChange(item.id, "quantity", event.target.value)
                  }
                  onBlur={blur(`item-quantity-${index}`)}
                />
                <FieldError
                  id={`quantity-error-${item.id}`}
                  message={quantityError}
                />
              </div>
              <div className="field item-rate">
                <label htmlFor={`rate-${item.id}`}>Rate</label>
                <input
                  id={`rate-${item.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={item.rate}
                  aria-invalid={Boolean(rateError)}
                  aria-describedby={rateError ? `rate-error-${item.id}` : undefined}
                  onChange={(event) =>
                    onItemChange(item.id, "rate", event.target.value)
                  }
                  onBlur={blur(`item-rate-${index}`)}
                />
                <FieldError id={`rate-error-${item.id}`} message={rateError} />
              </div>
              <div className="field item-amount-field">
                <span className="field-label" id={`amount-label-${item.id}`}>
                  Amount
                </span>
                <output
                  className="item-amount"
                  aria-labelledby={`amount-label-${item.id}`}
                >
                  {formatMoney(lineAmount(item), quote.currency)}
                </output>
              </div>
              <button
                type="button"
                className="icon-btn item-remove"
                aria-label={`Remove service ${index + 1}${item.service ? `: ${item.service}` : ""}`}
                title={
                  quote.items.length === 1
                    ? "A quote needs at least one service"
                    : "Remove this service"
                }
                disabled={quote.items.length === 1}
                onClick={() => onRemoveItem(item.id)}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      <div className="totals-controls">
        <div className="field">
          <label htmlFor="discount-percent">Discount %</label>
          <input
            id="discount-percent"
            type="number"
            min="0"
            max="100"
            step="0.5"
            inputMode="decimal"
            value={quote.discountPercent}
            aria-invalid={Boolean(errors.discountPercent)}
            aria-describedby={
              errors.discountPercent ? "discount-error" : undefined
            }
            onChange={(event) =>
              onFieldChange("discountPercent", event.target.value)
            }
            onBlur={blur("discountPercent")}
          />
          <FieldError id="discount-error" message={errors.discountPercent} />
        </div>
        <div className="field">
          <label htmlFor="tax-percent">Tax %</label>
          <input
            id="tax-percent"
            type="number"
            min="0"
            max="100"
            step="0.5"
            inputMode="decimal"
            value={quote.taxPercent}
            aria-invalid={Boolean(errors.taxPercent)}
            aria-describedby={errors.taxPercent ? "tax-error" : undefined}
            onChange={(event) => onFieldChange("taxPercent", event.target.value)}
            onBlur={blur("taxPercent")}
          />
          <FieldError id="tax-error" message={errors.taxPercent} />
        </div>
        <div className="field">
          <label htmlFor="advance-percent">Advance %</label>
          <input
            id="advance-percent"
            type="number"
            min="0"
            max="100"
            step="5"
            inputMode="decimal"
            value={quote.advancePercent ?? 0}
            aria-invalid={Boolean(errors.advancePercent)}
            aria-describedby={
              errors.advancePercent ? "advance-error" : undefined
            }
            onChange={(event) =>
              onFieldChange("advancePercent", event.target.value)
            }
            onBlur={blur("advancePercent")}
          />
          <FieldError id="advance-error" message={errors.advancePercent} />
        </div>
        <p className="totals-hint">
          Discount applies first, then tax. Advance is the % of the total due
          upfront; the rest is the balance on completion.
        </p>
      </div>
    </section>
  );
}
