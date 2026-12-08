"use strict";

const LOAD_PROMOS = {
  Globe: [
    { id: "globe-go-99", name: "Go+99", price: 99, benefit: "Data for browsing plus app data", validity: "7 days", tag: "Popular" },
    { id: "globe-go-149", name: "Go+149", price: 149, benefit: "More data for browsing and apps", validity: "7 days", tag: "More data" },
    { id: "globe-go-extra-99", name: "GoEXTRA 99", price: 99, benefit: "Data with calls and texts", validity: "7 days", tag: "All-in" },
    { id: "globe-go-unli-99", name: "GoUNLI 99", price: 99, benefit: "Unlimited-call style bundle with data", validity: "7 days", tag: "Calls + data" },
  ],
  TM: [
    { id: "tm-easysurf-50", name: "EasySURF 50", price: 50, benefit: "Data bundle for everyday browsing", validity: "3 days", tag: "Popular" },
    { id: "tm-easysurf-99", name: "EasySURF 99", price: 99, benefit: "Extended data bundle", validity: "7 days", tag: "More data" },
    { id: "tm-bundle-20", name: "Big Bente", price: 20, benefit: "App-focused data bundle", validity: "1 day", tag: "Social" },
    { id: "tm-fbml-15", name: "FBML 15", price: 15, benefit: "Social and gaming data bundle", validity: "1 day", tag: "Apps" },
  ],
  GOMO: [
    { id: "gomo-unli-599", name: "UNLI Data", price: 599, benefit: "Unlimited-data style bundle", validity: "30 days", tag: "Unlimited" },
    { id: "gomo-data-399", name: "No Expiry Data", price: 399, benefit: "Data bundle with no expiry demo", validity: "No expiry", tag: "No expiry" },
    { id: "gomo-mo-credits-99", name: "Mo Creds", price: 99, benefit: "Convert credits to calls and texts", validity: "No expiry", tag: "Flexible" },
  ],
  Cherry: [
    { id: "cherry-data-50", name: "Cherry Data 50", price: 50, benefit: "Prepaid data bundle", validity: "3 days", tag: "Popular" },
    { id: "cherry-combo-99", name: "Cherry Combo 99", price: 99, benefit: "Data, calls and texts bundle", validity: "7 days", tag: "All-in" },
    { id: "cherry-data-199", name: "Cherry Data 199", price: 199, benefit: "Extended prepaid data bundle", validity: "30 days", tag: "More data" },
  ],
  Smart: [
    { id: "smart-magic-99", name: "Magic Data 99", price: 99, benefit: "Data bundle with no expiry demo", validity: "No expiry", tag: "No expiry" },
    { id: "smart-power-99", name: "Power All 99", price: 99, benefit: "Data, calls and texts bundle", validity: "7 days", tag: "All-in" },
    { id: "smart-unli-5g-99", name: "Unli 5G 99", price: 99, benefit: "5G-focused data bundle", validity: "3 days", tag: "5G" },
  ],
  TNT: [
    { id: "tnt-saya-50", name: "Saya All 50", price: 50, benefit: "Data and all-network calls bundle", validity: "3 days", tag: "Popular" },
    { id: "tnt-data-99", name: "TNT Data 99", price: 99, benefit: "Prepaid data bundle", validity: "7 days", tag: "More data" },
    { id: "tnt-tiktok-50", name: "Unli TikTok 50", price: 50, benefit: "TikTok-focused data bundle", validity: "3 days", tag: "Apps" },
  ],
  DITO: [
    { id: "dito-level-up-esim-99", name: "DITO eSIM Level-Up 99", price: 89, originalPrice: 99, benefit: "9 GB data", validity: "15 days", tag: "Prepaid eSIM", artTitle: "LEVEL-UP 99" },
    { id: "dito-unli-esim-99", name: "DITO UNLI eSIM 99", price: 99, benefit: "UNLI all-access data, calls and texts", validity: "5 days", tag: "Limited-time", artTitle: "UNLI eSIM" },
    { id: "dito-unli-tiktok-esim-99", name: "DITO Level-Up 99 + UNLI TikTok", price: 99, benefit: "9 GB data with UNLI TikTok", validity: "15 days", tag: "Prepaid eSIM", artTitle: "UNLI TIKTOK" },
    { id: "dito-level-up-esim-199", name: "DITO Level-Up 199 eSIM", price: 159, originalPrice: 199, benefit: "20 GB data", validity: "15 days", tag: "Prepaid eSIM", artTitle: "LEVEL-UP 199" },
    { id: "dito-level-up-esim-299", name: "DITO Level-Up 299 eSIM", price: 299, benefit: "32 GB data", validity: "15 days", tag: "Prepaid eSIM", artTitle: "LEVEL-UP 299" },
    { id: "dito-traveler-esim-300", name: "DITO Traveler eSIM 300", price: 300, benefit: "12 GB data, local calls and texts", validity: "30 days", tag: "Traveler eSIM", artTitle: "TRAVELER 300" },
    { id: "dito-unli-esim-499", name: "DITO UNLI eSIM 499", price: 499, benefit: "UNLI all-access data, calls and texts", validity: "30 days", tag: "Limited-time", artTitle: "UNLI eSIM" },
    { id: "dito-traveler-esim-500", name: "DITO Traveler eSIM 500", price: 500, benefit: "25 GB data, local calls and texts", validity: "30 days", tag: "Traveler eSIM", artTitle: "TRAVELER 500" },
  ],
};

(() => {
  const telcos = ["Globe", "TM", "GOMO", "Cherry", "Smart", "TNT", "DITO"];
  const amounts = [10, 15, 20, 30, 50, 100, 150, 500, 1000];
  const loadDraft = () => ({
    category: "Mobile",
    telco: "Globe",
    number: "",
    amount: 50,
    promo: "",
    promoId: "",
    loadType: "regular",
    ...(State.loadDraft || {}),
  });
  const promoRows = (telco, selectedId) => (LOAD_PROMOS[telco] || []).map((offer) => {
    const discount = offer.originalPrice > offer.price
      ? `${Math.round((1 - offer.price / offer.originalPrice) * 100)}% OFF`
      : offer.tag;
    return `<label class="load-promo-card">
      <input type="radio" name="promo" value="${Fmt.esc(offer.id)}" ${selectedId===offer.id?'checked':''} required>
      <span class="load-promo-card__art load-promo-card__art--${telco.toLowerCase()}">
        <small>${Fmt.esc(discount)}</small>
        <b>${Fmt.esc(offer.artTitle || offer.name)}</b>
        <span>${Fmt.esc(offer.benefit)}</span>
        <i>${Fmt.esc(offer.validity.toUpperCase())}</i>
      </span>
      <span class="load-promo-card__main">
        <span class="load-promo-card__top"><b>${Fmt.esc(offer.name)}</b><small>${Fmt.esc(offer.tag)}</small></span>
        <span class="load-promo-card__benefit">${Fmt.esc(offer.benefit)}</span>
        <span class="load-promo-card__validity">Validity: ${Fmt.esc(offer.validity)} · Demo offer</span>
        <span class="load-promo-card__price">${Fmt.money(offer.price)}${offer.originalPrice > offer.price ? ` <del>${Fmt.money(offer.originalPrice)}</del>` : ""}</span>
      </span>
    </label>`;
  }).join("");
  Views.load = () => {
    const d = loadDraft();
    return `<section class="load-page"><div class="load-heading"><span class="load-phone-icon">${UI.icon("phone")}<b>₱</b><i>↗</i></span><div><h2>Buy Mobile Load</h2><p class="mut">Choose a service and send load in a few simple steps.</p></div></div>
      <div class="tabs load-tabs">${["Mobile","Broadband","Non-Telco"].map(x=>`<button type="button" class="${d.category===x?'on':''}" data-a="loadCategory" data-v="${x}">${x}</button>`).join('')}</div>
      <form class="card" data-f="loadNext">
      ${d.category === "Mobile" ? `<label class="f"><span>Select Telco</span><select name="telco" data-live="loadTelco">${telcos.map(t=>`<option ${d.telco===t?'selected':''}>${t}</option>`).join('')}</select></label>
        <label class="f"><span>Mobile number</span><input name="number" inputmode="tel" autocomplete="tel" placeholder="09XX XXX XXXX" maxlength="13" value="${Fmt.esc(d.number)}" required><small class="mut">Format validation only. Vipara cannot confirm whether this SIM exists or is active.</small></label>
        <h3>Choose load type</h3><div class="load-type-options"><button type="button" class="${d.loadType==='regular'?'on':''}" data-a="loadType" data-v="regular">Regular Load</button><button type="button" class="${d.loadType==='promo'?'on':''}" data-a="loadType" data-v="promo">Promo Load</button></div>
        ${d.loadType === "promo" ? `<h3 class="load-promo-title">${Fmt.esc(d.telco)} promos</h3><p class="mut load-promo-intro">Choose a promo to see its price, benefits and validity.</p><div class="load-promos">${promoRows(d.telco,d.promoId)}</div><p class="load-promo-disclaimer">Demo catalog only. Offer names and prices are examples, not live carrier inventory.</p>` : `<h3>Enter Desired Amount</h3><div class="load-amounts">${amounts.map(a=>`<label><input type="radio" name="amount" value="${a}" ${Number(d.amount)===a?'checked':''}><span>${a===1000?'₱1k':`₱${a}`}</span></label>`).join('')}</div>`}` : `<label class="f"><span>${d.category === 'Broadband' ? 'Broadband provider' : 'Service category'}</span><select name="telco">${(d.category==='Broadband'?['Globe At Home','PLDT Home','Converge','Smart Bro']:['Gaming credits','Entertainment','Digital services']).map(x=>`<option>${x}</option>`).join('')}</select></label><label class="f"><span>${d.category==='Broadband'?'Account / landline number':'Account or reference number'}</span><input name="number" required minlength="6" maxlength="24" placeholder="Enter account number"></label><h3>Enter Desired Amount</h3><div class="load-amounts">${amounts.map(a=>`<label><input type="radio" name="amount" value="${a}" ${Number(d.amount)===a?'checked':''}><span>${a===1000?'₱1k':`₱${a}`}</span></label>`).join('')}</div><p class="mut">Available demo products vary by provider.</p>`}
      <button class="btn">Review Load</button><p class="load-disclaimer">Demo only. No real telecom load or promo is purchased. Promo cards are sample offers, not live carrier listings.</p></form></section>`;
  };
  Live.loadTelco = { change(e) { const d=loadDraft(); d.telco=e.target.value; d.promoId=""; State.loadDraft=d; Router.render(); } };
  Object.assign(Actions, {
    loadCategory({v}) { State.loadDraft={...loadDraft(),category:v}; Router.render(); },
    loadType({v}) { State.loadDraft={...loadDraft(),loadType:v}; Router.render(); },
  });
})();
