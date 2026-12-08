"use strict";

/** White transaction receipt, shown after money leaves the wallet and from any Activity row. */
const Receipt = (() => {
  const HEADINGS = {
    send: "Money sent",
    receive: "Money received",
    bill: "Bill payment successful",
    "bank-out": "Cash out successful",
    "bank-in": "Cash in successful",
    bonus: "Welcome credit",
    intl: "Money received",
    card: "Payment successful",
    load: "Load order successful (demo)",
    loan: "Pay Later credit (demo)",
  };

  const heading = (tx) => tx.type === "load" && tx.details?.some(([key, value]) => key === "Payment method" && value === "Vipara Pay Later")
    ? "Pay Later load recorded (demo)"
    : HEADINGS[tx.type] || "Transaction";

  /** 1234567890123 → "1234 567 890 123" (legacy entries fall back to their short id). */
  const refNo = (tx) => (tx.refNo ? tx.refNo.replace(/(\d{4})(\d{3})(\d{3})(\d{3})/, "$1 $2 $3 $4") : tx.id);

  const rows = (tx) => {
    const list = tx.details?.length ? [...tx.details] : [["Description", tx.title]];
    if (tx.note) list.push(["Message", tx.note]);
    return list;
  };

  const amount = (tx) => Fmt.money(Math.abs(tx.amt));

  function html(tx) {
    const list = rows(tx).map(([k, v]) => `<div><dt>${Fmt.esc(k)}</dt><dd>${Fmt.esc(v)}</dd></div>`).join("");
    const fee = tx.details?.find(([key]) => key === "Pay Later fee (3%)")?.[1] || Fmt.money(0);
    const repaymentTotal = tx.details?.find(([key]) => key === "Repayment total")?.[1] || amount(tx);
    return `<article class="receipt" aria-label="${heading(tx)}">
      <header class="receipt__head"><span class="receipt__logo" aria-hidden="true">V</span>${Config.brand}</header>
      <div class="receipt__status">
        <span class="receipt__check" aria-hidden="true">✓</span>
        <p>${heading(tx)}</p>
        <strong class="receipt__amount">${amount(tx)}</strong>
        <span class="receipt__when">${Fmt.receiptTime(tx.ts)}</span>
      </div>
      <dl class="receipt__rows">${list}</dl>
      <dl class="receipt__rows receipt__totals">
        <div><dt>Amount</dt><dd>${amount(tx)}</dd></div>
        <div><dt>Fee</dt><dd>${Fmt.esc(fee)}</dd></div>
        <div class="is-total"><dt>${tx.details?.some(([key]) => key === "Repayment total") ? "Repayment total" : "Total"}</dt><dd>${Fmt.esc(repaymentTotal)}</dd></div>
        ${typeof tx.bal === "number" ? `<div><dt>Balance after</dt><dd>${Fmt.money(tx.bal)}</dd></div>` : ""}
      </dl>
      <p class="receipt__ref">Reference No. <b>${refNo(tx)}</b></p>
      <div class="receipt__actions"><button class="btn sm sec" data-a="copyReceipt" data-id="${tx.id}">Copy details</button></div>
    </article>`;
  }

  /** Plain-text version for the clipboard. */
  function text(tx) {
    return [
      `${Config.brand}: ${heading(tx)}`,
      `Amount: ${amount(tx)}`,
      ...rows(tx).map(([k, v]) => `${k}: ${v}`),
      ...(typeof tx.bal === "number" ? [`Balance after: ${Fmt.money(tx.bal)}`] : []),
      `Date and time: ${Fmt.receiptTime(tx.ts)}`,
      `Reference No.: ${refNo(tx)}`,
    ].join("\n");
  }

  return { html, text, show: (tx) => Dom.dialog(html(tx), "Done", "is-receipt") };
})();
