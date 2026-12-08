"use strict";

/** Cards: one physical and one virtual Visa card. */
(() => {
  const COPY = {
    physical: {
      title: "Physical card",
      text: "Your Vipara debit card for shops and ATMs. Freeze it right away if you misplace it.",
    },
    virtual: {
      title: "Virtual card",
      text: "For online payments. Use it anywhere Visa is accepted.",
    },
  };

  function section(card, holder) {
    const revealed = State.revealedCards.has(card.id);
    const info = COPY[card.kind];
    return `<section class="card-block">
      ${UI.bankCard(card, holder, revealed)}
      <h3>${info.title}</h3>
      <p class="mut">${info.text}</p>
      <div class="btn-row wrap">
        <button class="btn sm sec" data-a="toggleCard" data-id="${card.id}">${UI.icon(revealed ? "eyeOff" : "eye")} ${revealed ? "Hide details" : "Show details"}</button>
        <button class="btn sm sec" data-a="copyCard" data-id="${card.id}">${UI.icon("copy")} Copy number</button>
        <button class="btn sm ${card.frozen ? "" : "sec"}" data-a="freezeCard" data-id="${card.id}">${UI.icon(card.frozen ? "unlock" : "lock")} ${card.frozen ? "Unfreeze" : "Freeze"}</button>
      </div>
    </section>`;
  }

  Views.cards = () => {
    const user = Store.current();
    const holder = user.name.toUpperCase();
    if (!user.cards.length) {
      const pending = Verify.of(user).pending;
      return `<h2>Cards</h2>
        <div class="card nocards">${UI.icon("cards")}<div><b>No cards yet</b>
          <p class="mut">${pending ? "Your verification is under review. Your cards appear as soon as it is approved." : "Cards are for verified accounts. A Student ID earns a virtual card; any other valid ID earns a virtual card and a debit card."}</p></div>
          ${pending ? "" : `<button class="btn sm" data-a="startVerify">Verify now</button>`}</div>`;
    }
    const more = user.cards.length < Cards.KINDS.length && !Verify.of(user).pending
      ? `<div class="card nocards">${UI.icon("cards")}<div><b>Debit card locked</b><p class="mut">Verify with another valid ID (not a Student ID) to get your physical debit card.</p></div><button class="btn sm" data-a="startVerify">Verify more</button></div>`
      : "";
    return `<h2>Cards</h2><div class="home-card-scene home-section-box cards-scene">${user.cards.map((card) => section(card, holder)).join("")}</div>${more}`;
  };
})();
