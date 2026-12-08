"use strict";

/** Activity: the full ledger with search, type and date filters, and pages. Tapping a row opens its receipt. */
(() => {
  const select = (label, name, choices, current) =>
    `<label class="f"><span>${label}</span><select name="${name}">${Object.entries(choices)
      .map(([id, v]) => `<option value="${id}"${String(id) === String(current) ? " selected" : ""}>${Fmt.esc(Array.isArray(v) ? v[0] : v)}</option>`)
      .join("")}</select></label>`;

  /** The result list plus its pager. Re-rendered on its own while the filters keep keyboard focus. */
  UI.activityList = () => {
    const user = Store.current();
    const result = History.query(user.tx, State.activity);
    State.activity.page = result.page;
    if (!user.tx.length) {
      return '<p class="mut empty">No transactions yet. Use Cash In to fund your wallet.</p>';
    }
    if (!result.total) {
      return `<p class="mut empty">No transactions match your search or filters.</p>
        <button type="button" class="btn sm sec" data-a="txClear">Clear filters</button>`;
    }
    const pager =
      result.pages > 1
        ? `<nav class="pager" aria-label="Pages">
            <button type="button" class="btn sm sec" data-a="txPage" data-d="-1"${result.page === 1 ? " disabled" : ""}>Previous</button>
            <span>Page ${result.page} of ${result.pages}</span>
            <button type="button" class="btn sm sec" data-a="txPage" data-d="1"${result.page === result.pages ? " disabled" : ""}>Next</button>
          </nav>`
        : "";
    return `<p class="mut count">Showing ${result.from}–${result.to} of ${result.total}</p>${result.items.map(UI.txRow).join("")}${pager}`;
  };

  Views.activity = () => {
    const f = State.activity;
    return `<h2>Activity</h2>
      <div class="card filters" data-live="activity" role="search">
        ${UI.field("Search", "q", { type: "search", placeholder: "Name, note, reference no. or amount", value: f.q, autocomplete: "off", "aria-controls": "tx-list" })}
        <div class="filters__row">
          ${select("Type", "type", History.types, f.type)}
          ${select("Date", "range", History.ranges, f.range)}
        </div>
      </div>
      <div class="card" id="tx-list" aria-live="polite">${UI.activityList()}</div>`;
  };
})();
