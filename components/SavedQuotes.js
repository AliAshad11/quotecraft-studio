import { formatMoney, quoteTotals } from "@/lib/calculations";

export default function SavedQuotes({
  quotes,
  totalCount,
  search,
  activeId,
  onSearchChange,
  onLoad,
  onDuplicate,
  onDelete,
}) {
  return (
    <section className="panel saved-panel" aria-labelledby="saved-heading">
      <div className="panel-head">
        <div>
          <h2 id="saved-heading">Saved quotes</h2>
          <p>Stored only in this browser, on this device.</p>
        </div>
        <div className="field search-field">
          <label htmlFor="saved-search">Search saved quotes</label>
          <input
            id="saved-search"
            type="search"
            placeholder="Search by client or project…"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      {totalCount === 0 ? (
        <p className="empty-state">
          No saved quotes yet. Build one above and press{" "}
          <strong>Save quote</strong>.
        </p>
      ) : quotes.length === 0 ? (
        <p className="empty-state">
          No saved quotes match “{search}”. Try a different client or project
          name.
        </p>
      ) : (
        <ul className="saved-list">
          {quotes.map((saved) => {
            const totals = quoteTotals(
              saved.items,
              saved.discountPercent,
              saved.taxPercent,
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
                    {isActive ? <span className="active-badge">Editing</span> : null}
                  </h3>
                  <p className="saved-project">
                    {saved.projectTitle || "No project title"}
                  </p>
                  <p className="saved-meta">
                    {saved.validUntil ? `Valid until ${saved.validUntil}` : "No expiry date"}
                    {saved.updatedAt
                      ? ` · Saved ${new Date(saved.updatedAt).toLocaleDateString()}`
                      : ""}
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
