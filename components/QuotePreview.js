import {
  businessInitials,
  formatDate,
  formatMoney,
  lineAmount,
  visibleQuoteItems,
} from "@/lib/calculations";

export function statusClass(status) {
  return `status-badge status-${String(status ?? "Draft").toLowerCase()}`;
}

export default function QuotePreview({
  quote,
  totals,
  onSave,
  onCopy,
  onPrint,
}) {
  const items = visibleQuoteItems(quote.items);
  const contactItems = [quote.businessEmail, quote.businessPhone]
    .map((value) => String(value ?? "").trim())
    .filter(Boolean);
  const businessContact = contactItems.join("  ·  ");

  return (
    <section className="preview-wrap" aria-labelledby="preview-heading">
      <div className="preview" id="printable-quote">
        <div className="doc-accent" aria-hidden="true" />

        <header className="doc-header">
          <div className="doc-business">
            {quote.businessLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className="doc-logo"
                width={168}
                height={56}
                src={quote.businessLogo}
                alt={`${quote.businessName?.trim() || "Company"} logo`}
              />
            ) : (
              <span className="doc-monogram" aria-hidden="true">
                {businessInitials(quote.businessName)}
              </span>
            )}
            <div className="doc-business-text">
              <p className="doc-business-name">
                {quote.businessName?.trim() || "Your business"}
              </p>
              {contactItems.length ? (
                <p className="doc-business-contact">
                  {contactItems.map((item, index) => (
                    <span className="doc-contact-item" key={item}>
                      {index > 0 ? <span aria-hidden="true">· </span> : null}
                      {item}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
          <div className="doc-title-block">
            <p className="doc-title">QUOTE</p>
            {quote.quoteNumber ? (
              <p className="doc-number">{quote.quoteNumber}</p>
            ) : null}
            <span className={statusClass(quote.status)}>
              {quote.status ?? "Draft"}
            </span>
          </div>
        </header>

        <div className="doc-meta">
          <div className="doc-client">
            <p className="doc-label">Prepared for</p>
            <h2 id="preview-heading">{quote.clientName || "Your client"}</h2>
            {quote.projectTitle ? (
              <p className="doc-project">{quote.projectTitle}</p>
            ) : null}
          </div>
          <dl className="doc-dates">
            {quote.issueDate ? (
              <div>
                <dt>Issued</dt>
                <dd>{formatDate(quote.issueDate)}</dd>
              </div>
            ) : null}
            {quote.validUntil ? (
              <div>
                <dt>Valid until</dt>
                <dd>{formatDate(quote.validUntil)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Currency</dt>
              <dd>{quote.currency}</dd>
            </div>
          </dl>
        </div>

        <table className="preview-table">
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col" className="num">Qty</th>
              <th scope="col" className="num">Rate</th>
              <th scope="col" className="num">Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="preview-empty">
                  Your services will appear here — add your first one in step 3 and watch this quote come to life.
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <span className="preview-service">
                      {item.service?.trim() || "Service"}
                    </span>
                    {item.description?.trim() ? (
                      <span className="preview-description">
                        {item.description.trim()}
                      </span>
                    ) : null}
                  </td>
                  <td className="num">{item.quantity || 0}</td>
                  <td className="num">{formatMoney(item.rate, quote.currency)}</td>
                  <td className="num amount-cell">
                    {formatMoney(lineAmount(item), quote.currency)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        <div className="totals-row">
          <div className="totals-note">
            {totals.advancePercent > 0 ? (
              <p>
                To book this project, an advance of{" "}
                <strong>
                  {formatMoney(totals.advanceAmount, quote.currency)}
                </strong>{" "}
                is due on acceptance.
              </p>
            ) : null}
          </div>
          <dl className="totals-list" aria-live="polite">
            <div>
              <dt>Subtotal</dt>
              <dd>{formatMoney(totals.subtotal, quote.currency)}</dd>
            </div>
            {totals.discountAmount > 0 ? (
              <div>
                <dt>Discount ({totals.discountPercent}%)</dt>
                <dd>−{formatMoney(totals.discountAmount, quote.currency)}</dd>
              </div>
            ) : null}
            {totals.taxAmount > 0 ? (
              <div>
                <dt>Tax ({totals.taxPercent}%)</dt>
                <dd>{formatMoney(totals.taxAmount, quote.currency)}</dd>
              </div>
            ) : null}
            <div className="grand-total">
              <dt>Total</dt>
              <dd>{formatMoney(totals.total, quote.currency)}</dd>
            </div>
            {totals.advancePercent > 0 ? (
              <>
                <div className="advance-row">
                  <dt>Advance due ({totals.advancePercent}%)</dt>
                  <dd>{formatMoney(totals.advanceAmount, quote.currency)}</dd>
                </div>
                <div>
                  <dt>Balance on completion</dt>
                  <dd>{formatMoney(totals.balanceAmount, quote.currency)}</dd>
                </div>
              </>
            ) : null}
          </dl>
        </div>

        {quote.paymentTerms?.trim() ? (
          <section className="doc-section">
            <h3>Payment terms</h3>
            <p>{quote.paymentTerms.trim()}</p>
          </section>
        ) : null}
        {quote.notes?.trim() ? (
          <section className="doc-section">
            <h3>Notes</h3>
            <p>{quote.notes.trim()}</p>
          </section>
        ) : null}

        <footer className="doc-footer">
          <p>
            {quote.businessName?.trim()
              ? `Thank you for considering ${quote.businessName.trim()}.`
              : "Thank you for your consideration."}
            {businessContact ? ` Questions? ${businessContact}` : ""}
          </p>
          <p className="doc-generated">Generated with QuoteCraft Studio</p>
        </footer>
      </div>

      <div className="actions no-print">
        {onSave ? (
          <button type="button" className="btn btn-primary" onClick={onSave}>
            Save quote
          </button>
        ) : null}
        <button type="button" className="btn btn-ghost" onClick={onCopy}>
          Copy summary
        </button>
        <button type="button" className="btn btn-ghost" onClick={onPrint}>
          Print / PDF
        </button>
      </div>
    </section>
  );
}
