"use strict";

Views.send = () => {
  const prefill = State.takePrefill();
  return `<h2>Send money</h2>
    <form class="card" data-f="send">
      ${UI.field("Recipient mobile number", "to", {
        inputmode: "tel", required: true, placeholder: "0917 123 4567", value: prefill.to ? Fmt.localPhone(prefill.to) : "",
      })}
      ${UI.field("Amount (₱)", "amt", { type: "number", step: "0.01", min: "0.01", required: true, value: prefill.amt || "" })}
      ${UI.field("Note (optional)", "note", { maxlength: 60 })}
      <button class="btn">Review transfer</button>
    </form>`;
};
