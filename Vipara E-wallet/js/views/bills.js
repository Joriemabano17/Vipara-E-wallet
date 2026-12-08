"use strict";

(() => {
  function summaryStep(d) {
    return `<h2>Pay bills</h2>
      <div class="card">
        <div class="row"><span>${Fmt.esc(d.biller)}</span><b>${Fmt.money(d.amt)}</b></div>
        <p class="mut">CAN ${Fmt.esc(d.can)}${d.email ? " · " + Fmt.esc(d.email) : ""}</p>
      </div>
      <form class="card" data-f="bill">
        <h3>Billing address</h3>
        ${UI.addressFields(Store.current().addr)}
        <button class="btn">Pay bill</button>
        <button type="button" class="btn sec mt" data-a="billBack">Back</button>
      </form>`;
  }

  function detailsStep(d) {
    const groups = Object.entries(Verify.billers())
      .map(([category, billers]) => `<optgroup label="${category}">${UI.options(billers, d.biller)}</optgroup>`)
      .join("");
    const note = Verify.level() === "semi" ? '<p class="mut">Semi-verified: only mobile load can be paid. Verify with another valid ID to pay other bills.</p>' : "";
    return `<h2>Pay bills</h2>${note}
      <form class="card" data-f="billNext">
        ${UI.select("Biller", "biller", groups)}
        ${UI.field("Customer Account Number (CAN)", "can", {
          required: true, placeholder: "Enter CAN", pattern: "[A-Za-z0-9\\-]{6,20}",
          title: "6 to 20 letters, numbers or dashes", value: d.can || "",
        })}
        ${UI.field("Email address", "email", { type: "email", placeholder: "Enter Email Address (optional)", value: d.email || "" })}
        ${UI.field("Amount (₱)", "amt", { type: "number", step: "0.01", min: "0.01", required: true, placeholder: "Enter amount", value: d.amt || "" })}
        <button class="btn">Next</button>
      </form>`;
  }

  Views.bills = () => (State.bill.step === 2 ? summaryStep(State.bill.data) : detailsStep(State.bill.data));
})();
