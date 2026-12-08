"use strict";

/** Cash In / Cash Out: move money between this wallet and bank accounts (plus international receipts and partner banks). */
(() => {
  const TABS = [["in", "Cash In"], ["out", "Cash Out"], ["intl", "International"], ["bank", "Partner banks"]];

  const amountField = (label = "Amount (₱)") =>
    UI.field(label, "amt", { type: "number", step: "0.01", min: "0.01", required: true, placeholder: "Enter amount" });

  /** Bank + account number + holder name, shared by "Local bank" and "Link a partner bank". */
  const accountFields = (holderLabel, holderName) =>
    UI.select("Bank", "bank", UI.options(Catalog.banks)) +
    UI.field("Account number", "acct", {
      required: true, inputmode: "numeric", pattern: "\\d{8,16}", title: "8 to 16 digits", placeholder: "Enter account number",
    }) +
    UI.field(holderLabel, holderName, { required: true, placeholder: "Enter account name" });

  const directionButtons = (inLabel, outLabel) => `<div class="btn-row">
    <button class="btn" name="dir" value="in">${inLabel}</button>
    <button class="btn sec" name="dir" value="out">${outLabel}</button>
  </div>`;

  const balanceNote = () => {
    const user = Store.current();
    const limit = user.limit || Config.dailyLimit;
    return `<p class="mut">Wallet balance: <b>${State.balanceHidden ? "₱ ******" : Fmt.money(user.balance)}</b> · Daily spending limit: ${Fmt.money(limit)}</p>`;
  };

  const panels = {
    in: () => `<form class="card" data-f="cashin">
        <h3>Cash In</h3>
        <p class="mut">Top up your wallet from a bank account or e-wallet (simulated). The money is added right away. For GCash, use the 11-digit mobile number.</p>
        ${accountFields("Account name", "name")}
        ${amountField("Amount to cash in (₱)")}
        <button class="btn">Review cash in</button>
      </form>`,

    out: () => `<form class="card" data-f="cashout">
        <h3>Cash Out</h3>
        <p class="mut">Withdraw money from your wallet to a bank account or e-wallet (simulated).</p>
        ${balanceNote()}
        ${accountFields("Account name", "name")}
        ${amountField("Amount to cash out (₱)")}
        <button class="btn">Review cash out</button>
      </form>`,

    intl: () => `<form class="card" data-f="intl" data-live="intl">
        <p class="mut">Receive from abroad. Rates are indicative and a 1% fee applies (min ₱50, max ₱1,500).</p>
        ${UI.select("Currency", "cur", UI.options(Object.keys(Fx.rates)))}
        ${UI.field("Amount sent", "amt", { type: "number", step: "0.01", min: "0.01", required: true, placeholder: "Enter amount" })}
        ${UI.field("Sender name", "sender", { required: true, placeholder: "Enter sender name" })}
        <p id="prev" class="mut">Enter an amount to preview.</p>
        <button class="btn">Receive transfer</button>
      </form>`,

    bank: () => {
      const linked = Store.current().banks
        .map(
          (b) => `<form class="card" data-f="move" data-id="${b.id}">
            <div class="row">
              <div><b>${Fmt.esc(b.bank)}</b><p class="mut">****${b.acct.slice(-4)} · ${Fmt.esc(b.holder)}</p></div>
              <b>${Fmt.money(b.bal)}</b>
            </div>
            ${amountField()}
            ${directionButtons("Bank → Wallet", "Wallet → Bank")}
            <button type="button" class="btn sm bad mt" data-a="unlink" data-id="${b.id}">Unlink</button>
          </form>`
        )
        .join("");
      return `<form class="card" data-f="link">
          <h3>Link a partner bank</h3>
          ${accountFields("Account holder name", "holder")}
          <button class="btn">Link account</button>
        </form>${linked}`;
    },
  };

  Views.transfer = () => {
    const tabs = TABS.map(
      ([id, label]) => `<button class="${State.tab === id ? "on" : ""}" data-a="tab" data-t="${id}">${label}</button>`
    ).join("");
    return `<h2>Cash In / Out</h2><div class="tabs" role="tablist">${tabs}</div>${(panels[State.tab] || panels.in)()}`;
  };
})();
