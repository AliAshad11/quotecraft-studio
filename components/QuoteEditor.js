import { formatMoney, lineAmount, SUPPORTED_CURRENCIES } from "@/lib/calculations";

export default function QuoteEditor({
  quote,
  errors,
  onFieldChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onNewQuote,
}) {
  return (
    <section className="panel editor-panel" aria-labelledby="editor-heading">
      <div className="panel-head">
        <div>
          <h2 id="editor-heading">Quote details</h2>
          <p>Fill in the client, services and terms. Totals update live.</p>
        </div>
        {onNewQuote ? (
          <button type="button" className="btn btn-ghost" onClick={onNewQuote}>
            + New quote
          </button>
        ) : null}
      </div>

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
          />
          {errors.clientName ? (
            <p className="error-text" id="client-name-error" role="alert">
              {errors.clientName}
            </p>
          ) : null}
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
          <label htmlFor="valid-until">Valid until</label>
          <input
            id="valid-until"
            type="date"
            value={quote.validUntil}
            onChange={(event) => onFieldChange("validUntil", event.target.value)}
          />
        </div>

        <div className="field field-wide">
          <label htmlFor="payment-terms">Payment terms</label>
          <input
            id="payment-terms"
            type="text"
            placeholder="e.g. 50% upfront, 50% on launch"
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
        <h3>Services</h3>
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
          return (
            <div className="item-row" key={item.id}>
              <div className="field">
                <label htmlFor={`service-${item.id}`}>Service</label>
                <input
                  id={`service-${item.id}`}
                  type="text"
                  placeholder="Website design"
                  value={item.service}
                  onChange={(event) =>
                    onItemChange(item.id, "service", event.target.value)
                  }
                />
              </div>
              <div className="field item-description">
                <label htmlFor={`description-${item.id}`}>Description</label>
                <input
                  id={`description-${item.id}`}
                  type="text"
                  placeholder="What is included?"
                  value={item.description}
                  onChange={(event) =>
                    onItemChange(item.id, "description", event.target.value)
                  }
                />
              </div>
              <div className="field">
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
                />
                {quantityError ? (
                  <p
                    className="error-text"
                    id={`quantity-error-${item.id}`}
                    role="alert"
                  >
                    {quantityError}
                  </p>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor={`rate-${item.id}`}>Rate</label>
                <input
                  id={`rate-${item.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={item.rate}
                  onChange={(event) =>
                    onItemChange(item.id, "rate", event.target.value)
                  }
                />
              </div>
              <div className="field">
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
                className="icon-btn"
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
          />
          {errors.discountPercent ? (
            <p className="error-text" id="discount-error" role="alert">
              {errors.discountPercent}
            </p>
          ) : null}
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
          />
          {errors.taxPercent ? (
            <p className="error-text" id="tax-error" role="alert">
              {errors.taxPercent}
            </p>
          ) : null}
        </div>
        <p className="totals-hint">
          Discount is applied first, then tax on the discounted amount.
        </p>
      </div>
    </section>
  );
}
