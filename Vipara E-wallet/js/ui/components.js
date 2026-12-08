"use strict";

/** Reusable HTML template helpers. They return strings; callers decide where to render them. */
Object.assign(UI, {
  /** { required: true, value: "x" } → `required value="x"` (values are escaped). */
  attrs(obj = {}) {
    return Object.entries(obj)
      .filter(([, v]) => v !== false && v != null)
      .map(([k, v]) => (v === true ? k : `${k}="${Fmt.esc(v)}"`))
      .join(" ");
  },

  field(label, name, attrs) {
    return `<label class="f"><span>${label}</span><input name="${name}" ${UI.attrs(attrs)}></label>`;
  },

  select(label, name, optionsHtml, attrs) {
    return `<label class="f"><span>${label}</span><select name="${name}" ${UI.attrs(attrs)}>${optionsHtml}</select></label>`;
  },

  options(items, selected) {
    return items.map((item) => `<option${item === selected ? " selected" : ""}>${Fmt.esc(item)}</option>`).join("");
  },

  /** Name, mobile, email, birth date and address: shared by sign-up and My Account. `lock` freezes name and birth date once verified. */
  profileFields(user, phone, { lock = false, strict = false } = {}) {
    const today = new Date().toISOString().slice(0, 10);
    return `${UI.field("Full name", "name", { required: true, readonly: lock, placeholder: "First and last name", value: user.name || "" })}
      ${UI.field("Mobile number", "mobile", { readonly: true, value: Fmt.phone(phone) })}
      ${UI.field("Email address", "email", { type: "email", placeholder: "Enter email address", value: user.email || "" })}
      ${UI.field("Date of birth", "birth", { type: "date", max: today, required: strict || lock, readonly: lock, value: user.birth || "" })}
      ${lock ? '<p class="mut">Name and birth date are locked because your account is verified.</p>' : ""}
      <h3>Home address</h3>
      ${UI.addressFields(user.addr)}`;
  },

  /** Home-address block shared by My Account and bill payment. Region → province → city are dropdowns. */
  addressFields(a = {}) {
    const provinces = Address.provinces(a.region);
    const custom = a.city && !Address.cities(a.region, a.province).includes(a.city);
    const cityOptions = a.province
      ? Address.cityOptions(a.region, a.province, a.city)
      : Address.options([], "", "Select city / municipality");
    return `<div class="address" data-live="address">
      ${UI.select("Region", "region", Address.options(Catalog.regions, a.region, "Select region"), { required: true })}
      ${UI.select("Province", "province", Address.options(provinces, a.province, "Select province"), { required: true, disabled: !provinces.length })}
      ${UI.select("City / municipality", "city", cityOptions, { required: true, disabled: !a.province })}
      <label class="f" data-other-city${custom ? "" : " hidden"}><span>Your city or municipality</span>
        <input name="cityOther" placeholder="Enter city or municipality" value="${Fmt.esc(custom ? a.city : "")}"${custom ? " required" : ""}>
      </label>
      ${UI.field("Street, house no., barangay", "street", { required: true, placeholder: "Enter street address", value: a.street || "" })}
      ${UI.field("ZIP code", "zip", { required: true, inputmode: "numeric", pattern: "\\d{4}", maxlength: 4, placeholder: "Enter ZIP code", value: a.zip || "" })}
    </div>`;
  },

  /** One line of the activity list; tapping it opens the receipt. */
  txRow(t) {
    const credit = t.amt > 0;
    return `<button type="button" class="row row--btn" data-a="showReceipt" data-id="${t.id}" aria-label="Receipt: ${Fmt.esc(t.title)}">
      <span class="row__main"><b>${Fmt.esc(t.title)}</b><small class="mut">${Fmt.dateTime(t.ts)}${t.note ? " · " + Fmt.esc(t.note) : ""}</small></span>
      <span class="${credit ? "pos" : "neg"}">${credit ? "+" : "−"}${Fmt.money(Math.abs(t.amt))}</span>
    </button>`;
  },

  stackHint: (front) =>
    `Showing your ${front} card. Tap to switch to your ${front === "physical" ? "virtual" : "physical"} card.`,

  /**
   * Realistic bank card. Number and CVV show as asterisks until `revealed`.
   * `opts.front` (true/false) places the card in the Home stack; leave it out elsewhere.
   */
  bankCard(card, holder, revealed = false, opts = {}) {
    const isVirtual = card.kind === "virtual";
    const title = isVirtual ? "Virtual card" : "Physical card";
    const stacked = opts.front === undefined ? "" : ` is-stacked${opts.front ? " is-front" : ""}`;
    return `<article class="bank-card bank-card--${card.kind}${card.frozen ? " is-frozen" : ""}${stacked}" data-kind="${card.kind}" aria-label="${title} ending in ${card.num.slice(-4)}">
      <div class="bank-card__top">
        <span class="bank-card__brand">Vipara</span>
        <span class="bank-card__tag">${isVirtual ? "Virtual" : "Debit"}</span>
      </div>
      <div class="bank-card__chipline">
        ${isVirtual ? "" : '<span class="chip"></span>'}${UI.icon("contactless")}
      </div>
      <div class="bank-card__number">${revealed ? Cards.group(card.num) : Cards.mask(card.num)}</div>
      <div class="bank-card__bottom">
        <div class="bank-card__holder"><small>Card holder</small><b>${Fmt.esc(holder)}</b></div>
        <div><small>Valid thru</small><b>${card.exp}</b></div>
        <div><small>CVV</small><b>${revealed ? card.cvv : "***"}</b></div>
        <span class="bank-card__network">VISA</span>
      </div>
      ${card.frozen ? `<div class="bank-card__frozen">${UI.icon("lock")} Frozen</div>` : ""}
    </article>`;
  },
});
