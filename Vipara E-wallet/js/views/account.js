"use strict";

(() => {
  const pinAttrs = { type: "password", inputmode: "numeric", maxlength: Config.pin.length, pattern: `\\d{${Config.pin.length}}` };

  function profileForm(user, phone) {
    return `<form class="card" data-f="profile">
      <h3>Personal information</h3>
      ${UI.profileFields(user, phone, { lock: Verify.level(user) !== "none" })}
      <button class="btn">Save changes</button>
    </form>`;
  }

  function verifyCard(user) {
    const k = Verify.of(user);
    const wait = Verify.blockedMs(user);
    const [text, button] = k.pending
      ? ["Your ID is under review. This usually takes 5 to 10 minutes.", "View status"]
      : wait
        ? [`You used all ${Config.kyc.maxAttempts} attempts. Come back in ${Verify.waitText(wait)} to apply again.`, ""]
        : k.level === "full"
          ? ["Your account is Fully Verified. Every feature is unlocked.", ""]
          : k.level === "semi"
            ? ["Verified with a Student ID: only sending money and mobile load work. Verify with another valid ID to become Fully Verified.", "Verify with another ID"]
            : ["Verify your account to send money and pay mobile load. It takes a live photo and a valid ID.", "Verify now"];
    return `<div class="card">
      <h3>Verification</h3>
      <p><span class="badge badge--${k.level}">${Verify.title(k.level)}</span></p>
      <p class="mut">${text}</p>
      ${button ? `<button class="btn" data-a="startVerify">${button}</button>` : ""}
    </div>`;
  }

  function securityForm(user) {
    const idleOptions = Catalog.idleOptions
      .map(([minutes, label]) => `<option value="${minutes}"${(user.idle || 0) === minutes ? " selected" : ""}>${label}</option>`)
      .join("");
    return `<form class="card" data-f="security">
      <h3>Security</h3>
      ${UI.field("New MPIN", "newpin", { ...pinAttrs, placeholder: `Enter new ${Config.pin.length}-digit MPIN` })}
      ${UI.field("Confirm MPIN", "confirm", { ...pinAttrs, placeholder: "Re-enter MPIN" })}
      ${UI.select("Auto log-out", "idle", idleOptions)}
      <p class="mut">Leave the MPIN fields empty to change only auto log-out. Your MPIN is only asked when you log in.</p>
      <button class="btn">Save security settings</button>
    </form>`;
  }

  function fingerprintCard(user) {
    return `<div class="card">
      <h3>Fingerprint login</h3>
      <div class="row">
        <span class="mut">${user.bio ? "On: you can log in with your fingerprint." : "Off: you log in with your MPIN."}</span>
        <button class="btn sm ${user.bio ? "sec" : ""}" data-a="toggleFingerprint">${user.bio ? "Turn off" : "Turn on"}</button>
      </div>
    </div>`;
  }

  function limitForm(user, phone) {
    const limit = user.limit || Config.dailyLimit;
    const left = Math.max(limit - Ledger.spentToday(phone), 0);
    return `<form class="card" data-f="limit">
      <h3>Daily limit</h3>
      <p class="mut">Spent today ${Fmt.money(Ledger.spentToday(phone))} · ${Fmt.money(left)} left</p>
      ${UI.field("Daily limit (₱)", "limit", { type: "number", min: Config.limits.minDaily, max: Config.limits.transaction, step: 100, required: true, value: limit })}
      <button class="btn">Update limit</button>
    </form>`;
  }

  Views.account = () => {
    const user = Store.current();
    const phone = Store.phone();
    const since = Fmt.monthYear(user.since || user.tx.at(-1)?.ts || Date.now());

    return `<h2>My Account</h2>
      <div class="card profile">
        <div class="avatar">${Fmt.esc(Fmt.initials(user.name))}</div>
        <div>
          <b>${Fmt.esc(user.name)}</b>
          <p class="mut">Account no. ${phone} · Member since ${since}</p>
          ${user.tier ? `<span class="badge">${Fmt.esc(user.tier)} tier</span>` : ""}<span class="badge badge--${Verify.level(user)}">${Verify.title(Verify.level(user))}</span>
        </div>
      </div>
      ${verifyCard(user)}
      ${profileForm(user, phone)}
      ${securityForm(user)}
      ${fingerprintCard(user)}
      ${limitForm(user, phone)}
      ${user.loans?.length ? `<div class="card"><h3>Vipara Pay Later</h3><p class="mut">Demo credit balance. A 3% service fee is added to each Pay Later load.</p>${user.loans.filter(x=>x.status!=="paid").map(x=>`<div class="row"><span>${Fmt.money(x.principal)} principal + ${Fmt.money(x.fee)} fee</span><b>${Fmt.money(x.balance)}</b></div>`).join("")}</div>` : ""}
      <div class="card">
        <h3>Linked accounts</h3>
        <div class="row"><span>Cards</span><button class="btn sm sec" data-a="go" data-v="cards">${user.cards.length} ${user.cards.length === 1 ? "card" : "cards"}</button></div>
        <div class="row"><span>Partner banks</span><button class="btn sm sec" data-a="openBanks">${user.banks.length} linked</button></div>
      </div>
      <div class="card">
        <h3>Session</h3>
        <button class="btn sec" data-a="logout">Log out</button>
        <button class="btn bad mt" data-a="erase">Erase data on this device</button>
      </div>`;
  };
})();
