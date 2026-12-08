"use strict";

/** The verification window: step 1 live face check, step 2 valid ID, then review and result. */
(() => {
  const STEP = { phone: 1, face: 2, id: 3, review: 3, failed: 3, done: 3 };
  const STEPS = 3;
  const dot = (color) => `<i class="kyc__dot kyc__dot--${color}"></i>`;

  const head = (k) => `<header class="kyc__head">
      <button class="link-btn" data-a="kycExit">${UI.icon("close")} Close</button>
      <span class="kyc__step">Step ${STEP[k.step]} of ${STEPS}</span>
    </header>
    <div class="kyc__bar"><i style="width:${(STEP[k.step] / STEPS) * 100}%"></i></div>`;

  /** Step 1: the app texts a code to the account's number (demo: shown on screen). */
  function phoneStep(k, user) {
    const otp = k.otp || {};
    const code = otp.code || "000000";
    const half = Config.otp.length / 2;
    const boxes = Array.from({ length: Config.otp.length }, (_, i) =>
      `<input class="otp__box" inputmode="numeric" autocomplete="${i === 0 ? "one-time-code" : "off"}" aria-label="Digit ${i + 1} of ${Config.otp.length}">`
    ).join("");
    return `<h1>Confirm your number</h1>
      <p class="mut">Before we verify you, enter the code we sent to <b>${Fmt.phone(Store.phone())}</b>.</p>
      <div class="sms" role="note" aria-label="Demo text message">
        <div class="sms__head">${UI.icon("message")}<span>Messages · now</span></div>
        <p><b>VIPARA</b>: Your verification code is <strong class="sms__code">${code.slice(0, half)} ${code.slice(half)}</strong>.
           It expires in ${Config.otp.ttlMs / 60000} minutes. Never share it with anyone.</p>
        <small>Demo mode: no real SMS is sent. Type the code above to continue.</small>
      </div>
      <form class="card" data-f="kycOtp" autocomplete="off">
        <div class="otp" data-live="otp" role="group" aria-label="Verification code">${boxes}</div>
        <button class="btn">Confirm</button>
        <button type="button" class="btn sec mt" data-a="kycResend">Resend code</button>
      </form>`;
  }

  function faceStep(k) {
    const running = k.live === "running";
    const camera = running ? '<video id="kyc-video" autoplay playsinline muted></video>' : UI.icon("user");
    return `<h1>Face check</h1>
      <p class="mut">${running ? "Keep your face inside the circle and follow the instructions." : "A live photo makes sure it’s really you. It needs your camera: a mobile phone, or a computer with a camera. Find good light and remove any mask, cap or glasses."}</p>
      <div class="kyc__ring" id="kyc-ring" data-color="green"><div class="kyc__cam">${camera}</div></div>
      <p class="kyc__instr" id="kyc-instr" role="status" aria-live="polite">${running ? "Get ready…" : "Hold still, then turn left and right."}</p>
      ${running ? '<div class="kyc__prog"><i id="kyc-prog"></i></div><p class="kyc__count mut">Step <span id="kyc-count">1 of 4</span></p>' : ""}
      <ul class="kyc__legend">
        <li>${dot("green")} Hold</li><li>${dot("blue")} Turn left</li><li>${dot("red")} Turn right</li><li>${dot("green")} Hold again</li>
      </ul>
      ${k.camError ? `<p class="kyc__error" role="alert">${Fmt.esc(k.camError)}</p>` : ""}
      ${running
        ? `<button class="btn sec" data-a="kycLight" id="kyc-light">${k.light ? "Light: On" : "Light: Off"}</button>`
        : `<button class="btn" data-a="kycStartFace">${k.camError ? "Try again" : "Start face check"}</button>`}`;
  }

  function idStep(k, user) {
    const semi = Verify.level(user) === "semi";
    const list = Catalog.ids
      .filter((id) => !(semi && id.id === "student"))
      .map((id) => `<label class="kyc__id"><input type="radio" name="idType" value="${id.id}" required><span><b>${id.label}</b><small>${id.note}</small></span></label>`)
      .join("");
    return `<h1>Valid ID</h1>
      <p class="mut">${semi ? "Use a valid ID other than a Student ID to become Fully Verified." : "Choose the ID you will use. A Student ID gives Semi-verified; any other valid ID gives Fully Verified."}</p>
      <form class="card" data-f="kycId">
        <h3>Choose your ID</h3>
        ${list}
        ${UI.field("ID number", "number", { required: true, maxlength: 25, placeholder: "As printed on your ID" })}
        ${UI.field("Full name on ID", "name", { required: true, placeholder: "As printed on your ID" })}
        ${UI.field("Birth date on ID", "birth", { type: "date", required: true })}
        <label class="f"><span>Photo of the front of your ID</span><input type="file" name="photo" accept="image/*" capture="environment" required></label>
        <p class="mut">Demo: your ID photo isn’t uploaded or saved. We compare the name, birth date and age with your account.</p>
        <button class="btn">Submit for review</button>
      </form>`;
  }

  function reviewStep(user) {
    const pending = Verify.of(user).pending;
    return `<div class="kyc__center">
        <div class="kyc__spin" aria-hidden="true"></div>
        <h1>Reviewing your ID</h1>
        <p class="mut">${Verify.idDef(pending.idType).label} · usually 5 to 10 minutes. You can close this window; we’ll tell you when it’s done.</p>
        <p class="kyc__time"><span id="kyc-countdown">–:––</span></p>
        <button class="btn" data-a="kycExit">Back to home</button>
        <button class="link-btn" data-a="kycSkip">Demo: skip the wait</button>
      </div>`;
  }

  function failedStep(k, user) {
    const fail = k.fail || { left: 0, age: null };
    const wait = Verify.blockedMs(user);
    return `<div class="kyc__center">
        <span class="kyc__bad">${UI.icon("alert")}</span>
        <h1>We couldn’t verify you</h1>
        <p class="mut">Your ID, face and age didn’t match. Check that the name and birth date match your ID and your account.</p>
        ${fail.age ? `<p class="mut">${fail.age.label} is only valid if you are ${fail.age.minAge} years old or above.</p>` : ""}
        ${wait
          ? `<p><b>You used all ${Config.kyc.maxAttempts} attempts.</b><br>Come back in ${Verify.waitText(wait)} (24 hours) to apply again.</p>
             <button class="btn" data-a="kycExit">Back to home</button>`
          : `<p><b>Attempts left: ${fail.left} of ${Config.kyc.maxAttempts}</b></p>
             <button class="btn" data-a="kycRetry">Try again</button>
             <button class="btn sec" data-a="kycExit">Back to home</button>`}
      </div>`;
  }

  function doneStep(user) {
    const level = Verify.level(user);
    return `<div class="kyc__center">
        <span class="kyc__good">${UI.icon("shield")}</span>
        <h1>${Verify.title(level)}</h1>
        <p class="mut">${level === "full"
          ? "Your ID was approved. Every feature is unlocked."
          : "Your Student ID was approved. Only sending money and mobile load work for now. Verify with another valid ID to become Fully Verified."}</p>
        <button class="btn" data-a="kycExit">Back to home</button>
        ${level === "semi" ? '<button class="btn sec" data-a="startVerify">Verify with another ID</button>' : ""}
      </div>`;
  }

  Views.verify = () => {
    const user = Store.current();
    const k = State.kyc;
    if (Verify.of(user).pending && k.step !== "done") k.step = "review";
    const body = { phone: () => phoneStep(k, user), face: () => faceStep(k), id: () => idStep(k, user), review: () => reviewStep(user), failed: () => failedStep(k, user), done: () => doneStep(user) }[k.step]();
    return `<section class="kyc${k.step === "face" && k.live === "running" && k.light ? " is-lit" : ""}">${head(k)}${body}</section>`;
  };
})();
