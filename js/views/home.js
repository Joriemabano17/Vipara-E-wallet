"use strict";

(() => {
  function requestRow(r) {
    return `<div class="row">
      <div><p><b>${Fmt.esc(Store.label(r.from))}</b> asks for ${Fmt.money(r.amt)}</p><p class="mut">${Fmt.esc(r.note || "")}</p></div>
      <div class="btn-row">
        <button class="btn sm" data-a="payRequest" data-id="${r.id}">Pay</button>
        <button class="btn sm sec" data-a="declineRequest" data-id="${r.id}">Decline</button>
      </div>
    </div>`;
  }

  /** No cards yet: a new account earns them by verifying. */
  function noCards(user) {
    const k = Verify.of(user);
    const text = k.pending ? "Your verification is under review. Your cards appear as soon as it is approved." : "Verify your account to get your virtual card and debit card.";
    return `<div class="card nocards">${UI.icon("cards")}<div><b>No cards yet</b><p class="mut">${text}</p></div>${k.pending ? "" : `<button class="btn sm" data-a="startVerify">Verify now</button>`}</div>`;
  }

  /** Physical card in front, virtual card peeking out behind it. Clicking the stack swaps them (only when there are two). */
  function cardStack(user) {
    if (!user.cards.length) return noCards(user);
    if (!user.cards.some((c) => c.kind === State.frontCard)) State.frontCard = user.cards[0].kind;
    const holder = user.name.toUpperCase();
    const two = user.cards.length > 1;
    const cards = user.cards
      .map((c) => UI.bankCard(c, holder, false, { front: c.kind === State.frontCard }))
      .join("");
    const hint = two ? UI.stackHint(State.frontCard) : "Your virtual card. Verify with another valid ID to also get a debit card.";
    return `<div class="card-stack${two ? "" : " is-single"}"${two ? ' data-a="swapCard" role="button" tabindex="0"' : ""} aria-label="${hint}">${cards}</div>
      <p class="stack-hint mut">${hint}</p>
      <div class="stack-actions"><button class="btn sm sec" data-a="go" data-v="cards">${UI.icon("eye")} Show details</button></div>`;
  }

  function promoPanel() {
    return `<button class="promo-ad" data-a="go" data-v="load" aria-label="Open Vipara Load Center"><span class="promo-kicker">VIPARA EXCLUSIVE</span><b>Load up.<br>Stay connected.</b><span>Explore mobile promos and load options</span><i>Explore Load Center →</i><small>Offers shown are demo examples</small></button>`;
  }

  function loadAdGallery() {
    return `<div class="home-load-ad-gallery" aria-label="Vipara load advertisements">
      <button class="home-load-ad" data-a="go" data-v="load" aria-label="Open regular load">
        <img src="Picture/vipara_load_ad_boy.png" alt="Boy holding a phone with a regular load confirmation and supported networks">
        <span><b>Regular Load</b><small>Choose an amount and top up</small></span>
      </button>
      <button class="home-load-ad" data-a="go" data-v="load" aria-label="Browse promo load offers">
        <img src="Picture/vipara_load_ad_girl.png" alt="Girl holding a phone with a promo load confirmation and supported networks">
        <span><b>Promo Load</b><small>Browse bundles and choose an offer</small></span>
      </button>
    </div>`;
  }

  function brandHeading(user) {
    return `<section class="home-brand-heading home-section-box">
      <span class="greeting">Hello, <b>${Fmt.esc(Fmt.firstName(user.name))}</b></span>
      <div class="home-heading-line">
        <div class="vipara-orbit"><span class="vipara-mark">V</span></div>
        <div class="home-heading-copy"><h1>Vipara</h1><p>Your money, moving with you.</p></div>
      </div>
    </section>`;
  }

  Views.home = () => {
    const user = Store.current();
    const hidden = State.balanceHidden;
    const tiles = QUICK_ACTIONS.map((a) => a.action
      ? `<button data-a="${a.id}">${UI.icon(a.icon)}<span>${a.label}</span></button>`
      : `<button data-a="go" data-v="${a.id}">${UI.icon(a.icon)}<span>${a.label}</span></button>`).join("");

    return `${brandHeading(user)}<div class="home-layout"><div class="home-content">
      <div class="home-card-scene home-section-box">
        ${cardStack(user)}
        <section class="home-balance-actions">
          <div class="hero"><small>Available balance</small><div class="big">${hidden ? "₱ ******" : Fmt.money(user.balance)}</div><small>${Fmt.phone(Store.phone())} · <button class="link-btn" data-a="toggleBalance">${UI.icon(hidden ? "eye" : "eyeOff")} ${hidden ? "Show balance" : "Hide balance"}</button></small></div>
          <div class="quick">${tiles}</div>
        </section>
      </div>
      ${Verify.banner(user)}
      ${user.req.length ? `<div class="card home-section-box"><h3>Payment requests</h3>${user.req.map(requestRow).join("")}</div>` : ""}
      <div class="card home-section-box home-activity"><div class="row"><h3>Recent activity</h3><button class="link-btn" data-a="go" data-v="activity">See all</button></div>${user.tx.slice(0,5).map(UI.txRow).join("") || '<p class="mut">No activity yet. Use Cash In to fund your wallet.</p>'}</div>
      </div><aside class="home-promo-panel home-section-box">${promoPanel()}${loadAdGallery()}</aside></div>
      `;
  };
})();
