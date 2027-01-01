import {
  formatDate,
  formatMoney,
  QUOTE_STATUSES,
  quoteTotals,
} from "@/lib/calculations";
import { statusClass } from "@/components/QuotePreview";

export default function SavedQuotes({
  quotes,
  totalCount,
  search,
  statusFilter,
  sortBy,
  activeId,
  onSearchChange,
  onStatusFilterChange,
  onSortChange,
  onLoad,
  onDuplicate,
  onDelete,
}) {
  return (
    <section className="panel saved-panel" id="saved-quotes" aria-labelledby="saved-heading">
      <div className="panel-head saved-head">
        <div>
          <h2 id="saved-heading">Saved quotes</h2>
          <p>Stored only in this browser, on this device. Quotes marked <strong>Sample</strong> are examples we added so you can explore — they are not your data; delete them anytime.</p>
        </div>
        <div className="saved-controls">
          <div className="field search-field">
            <label htmlFor="saved-search">Search saved quotes</label>
            <input
              id="saved-search"
              type="search"
              placeholder="Search client, project, number…"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="saved-status-filter">Status</label>
            <select
              id="saved-status-filter"
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
            >
              <option value="All">All statuses</option>
              {QUOTE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="saved-sort">Sort by</label>
            <select
              id="saved-sort"
              value={sortBy}
              onChange={(event) => onSortChange(event.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="highest">Highest value</option>
              <option value="lowest">Lowest value</option>
            </select>
          </div>
        </div>
      </div>

      {totalCount === 0 ? (
        <p className="empty-state">
          No saved quotes yet. Build one above and press{" "}
          <strong>Save quote</strong>.
        </p>
      ) : quotes.length === 0 ? (
        <p className="empty-state">
          No saved quotes match your search and filters. Try a different
          client, project, number or status.
        </p>
      ) : (
        <ul className="saved-list">
          {quotes.map((saved) => {
            const totals = quoteTotals(
              saved.items,
              saved.discountPercent,
              saved.taxPercent,
              saved.advancePercent,
            );
            const isActive = saved.id === activeId;
            return (
              <li
                key={saved.id}
                className={`saved-card${isActive ? " saved-card-active" : ""}`}
              >
                <div className="saved-main">
                  <h3>
                    {saved.clientName || "Untitled client"}
                    <span className={statusClass(saved.status)}>
                      {saved.status ?? "Draft"}
                    </span>
                    {saved.isSample || String(saved.id).startsWith("sample-") ? <span className="sample-badge">Sample</span> : null}
                    {isActive ? <span className="active-badge">Editing</span> : null}
                  </h3>
                  <p className="saved-project">
                    {saved.projectTitle || "No project title"}
                  </p>
                  <p className="saved-meta">
                    {[
                      saved.quoteNumber || null,
                      saved.validUntil
                        ? `Valid until ${formatDate(saved.validUntil)}`
                        : "No expiry date",
                      saved.updatedAt
                        ? `Saved ${formatDate(saved.updatedAt)}`
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p className="saved-total">
                  {formatMoney(totals.total, saved.currency)}
                </p>
                <div className="saved-actions">
                  <button
                    type="button"
                    className="btn btn-ghost btn-small"
                    onClick={() => onLoad(saved)}
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-small"
                    onClick={() => onDuplicate(saved)}
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-small"
                    onClick={() => onDelete(saved)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
