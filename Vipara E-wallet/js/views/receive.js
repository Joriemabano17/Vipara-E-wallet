"use strict";

Views.receive = () => `<h2>Receive money</h2>
  <div class="card center">
    <div class="qr"><div id="qr"></div></div>
    <p><b>${Fmt.esc(Store.current().name)}</b><br><span class="mut">${Fmt.phone(Store.phone())}</span></p>
    ${UI.field("Fixed amount (optional)", "qa", {
      type: "number", step: "0.01", min: "0", "data-live": "qr", value: State.qrAmount,
    })}
    <button class="btn sec" data-a="copyNumber">${UI.icon("copy")} Copy my number</button>
  </div>
  <h3>Request money</h3>
  <form class="card" data-f="request">
    ${UI.field("From (mobile number)", "to", { inputmode: "tel", required: true })}
    ${UI.field("Amount (₱)", "amt", { type: "number", step: "0.01", min: "0.01", required: true })}
    ${UI.field("Note", "note", { maxlength: 60 })}
    <button class="btn">Send request</button>
  </form>`;
