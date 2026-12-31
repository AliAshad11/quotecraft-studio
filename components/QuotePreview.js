import { formatMoney, lineAmount } from "@/lib/calculations";

export default function QuotePreview({
  quote,
  totals,
  onSave,
  onCopy,
  onPrint,
}) {
  return (
    <section className="preview-wrap" aria-labelledby="preview-heading">
      <div className="preview" id="printable-quote">
        <div className="preview-head">
          <div>
            <p className="preview-kicker">Quote</p>
            <h2 id="preview-heading">{quote.clientName || "Your client"}</h2>
            {quote.projectTitle ? (
              <p className="preview-project">{quote.projectTitle}</p>
            ) : null}
          </div>
          {quote.validUntil ? (
            <p className="preview-valid">
              Valid until
              <strong>{quote.validUntil}</strong>
            </p>
          ) : null}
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
            {quote.items.map((item) => (
              <tr key={item.id}>
                <td>
                  <span className="preview-service">
                    {item.service || "Service"}
                  </span>
                  {item.description ? (
                    <span className="preview-description">{item.description}</span>
                  ) : null}
                </td>
                <td className="num">{item.quantity || 0}</td>
                <td className="num">{formatMoney(item.rate, quote.currency)}</td>
                <td className="num">
                  {formatMoney(lineAmount(item), quote.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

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
        </dl>

        {quote.paymentTerms ? (
          <p className="preview-terms">
            <strong>Payment terms:</strong> {quote.paymentTerms}
          </p>
        ) : null}
        {quote.notes ? <p className="preview-notes">{quote.notes}</p> : null}
        <p className="preview-foot">Generated with QuoteCraft Studio</p>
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
