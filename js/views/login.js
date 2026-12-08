"use strict";

/**
 * Login. The home screen of a logged-out visitor shows the saved number, a box with two ways in
 * (MPIN or fingerprint), "Lock my Account", Help Center and Forgot MPIN?
 * Other steps: another number, one-time code, and creating an MPIN.
 */
(() => {
  const mark = '<span class="auth__mark" aria-hidden="true">V</span>';
  const mpinAttrs = {
    type: "password", inputmode: "numeric", maxlength: Config.pin.length,
    pattern: `\\d{${Config.pin.length}}`, required: true, autocomplete: "new-password",
  };
  const OTP_INTRO = {
    login: "Enter the code to continue to log in.",
    register: "Verify your number to create your MPIN.",
    device: "Verify this number to log in with it.",
    reset: "Verify your number to reset your MPIN.",
    unlock: "Verify your number to unlock your account.",
    signup: "Verify your number to create your account.",
  };

  /* ---------- steps outside the box ---------- */

  /** The first window: asks for the mobile number. Unknown numbers are sent to the sign-up window. */
  function entryStep() {
    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Welcome to ${Config.brand}</h1>
      <p class="mut">Enter your mobile number to continue.</p>
      <form class="card" data-f="entry">
        ${UI.field("Mobile number", "phone", { inputmode: "tel", autocomplete: "tel", required: true, autofocus: true, placeholder: "09XX XXX XXXX", value: State.login.phone || "" })}
        <button class="btn">Continue</button>
      </form>
      <div class="auth__help"><button class="link-btn" data-a="help">Help Center</button></div>
    </section>`;
  }

  /** The sign-up window: number, then a code sent by text (OTP) or to Gmail, before the account is created. */
  function signupStep() {
    const l = State.login;
    const method = l.method || "sms";
    const option = (value, title, note) => `<label class="kyc__id"><input type="radio" name="method" value="${value}"${method === value ? " checked" : ""} data-live="method"><span><b>${title}</b><small>${note}</small></span></label>`;
    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Create your account</h1>
      <p class="mut">This number isn’t registered yet. Enter your details and choose how to get your code.</p>
      <form class="card" data-f="signupStart">
        ${UI.field("Mobile number", "phone", { inputmode: "tel", autocomplete: "tel", required: true, placeholder: "09XX XXX XXXX", value: l.phone || "" })}
        <h3>Send my code by</h3>
        ${option("sms", "OTP code", "A 6-digit code by text message to your number")}
        ${option("email", "Gmail code", "A 6-digit code sent to your Gmail address")}
        <div id="signup-gmail"${method === "email" ? "" : " hidden"}>
          ${UI.field("Gmail address", "email", { type: "email", autocomplete: "email", placeholder: "you@gmail.com", value: l.email || "" })}
        </div>
        <button class="btn">Send code</button>
        <button type="button" class="link-btn mt" data-a="cancelLogin">Back</button>
      </form>
    </section>`;
  }

  function otpStep() {
    const { phone, code, purpose, channel, email } = State.auth;
    const viaEmail = channel === "email";
    const wait = Auth.secondsUntilResend();
    const half = Config.otp.length / 2;
    const boxes = Array.from({ length: Config.otp.length }, (_, i) =>
      `<input class="otp__box" inputmode="numeric" autocomplete="${i === 0 ? "one-time-code" : "off"}"
        aria-label="Digit ${i + 1} of ${Config.otp.length}"${i === 0 ? " autofocus" : ""}>`
    ).join("");

    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Enter your code</h1>
      <p class="mut">${OTP_INTRO[purpose]} We sent a ${Config.otp.length}-digit ${viaEmail ? "Gmail" : "OTP"} code to <b>${viaEmail ? Fmt.esc(email) : Fmt.phone(phone)}</b>.</p>

      <div class="sms" role="note" aria-label="Demo ${viaEmail ? "email" : "text message"}">
        <div class="sms__head">${UI.icon("message")}<span>${viaEmail ? "Gmail · now" : "Messages · now"}</span></div>
        <p><b>VIPARA</b>: Your ${viaEmail ? "Gmail" : "one-time"} code is <strong class="sms__code">${code.slice(0, half)} ${code.slice(half)}</strong>.
           It expires in ${Config.otp.ttlMs / 60000} minutes. Never share it with anyone.</p>
        <small>Demo mode: no real ${viaEmail ? "email" : "SMS"} is sent. Type the code above to continue.</small>
      </div>

      <form class="card" data-f="otp" autocomplete="off">
        <div class="otp" data-live="otp" role="group" aria-label="One-time code">${boxes}</div>
        <button class="btn">Verify</button>
        <button type="button" class="btn sec mt" id="resend-btn" data-a="resend"${wait > 0 ? " disabled" : ""}>
          ${wait > 0 ? `Resend code in ${wait}s` : "Resend code"}
        </button>
        <button type="button" class="link-btn mt" data-a="cancelLogin">Cancel</button>
      </form>
    </section>`;
  }

  function profileStep() {
    const phone = Auth.phone();
    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Tell us about you</h1>
      <p class="mut">Add your details to finish creating your account. You can edit them later in My Account.</p>
      <form class="card" data-f="signupProfile">
        <h3>Personal information</h3>
        ${UI.profileFields(Store.data.users[phone], phone, { strict: true })}
        <button class="btn">Continue</button>
        <button type="button" class="link-btn mt" data-a="cancelLogin">Cancel</button>
      </form>
    </section>`;
  }

  function createStep() {
    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Create your MPIN</h1>
      <p class="mut">Choose a ${Config.pin.length}-digit MPIN. You’ll use it to log in.</p>
      <form class="card" data-f="createMpin" autocomplete="off">
        ${UI.field("New MPIN", "mpin", { ...mpinAttrs, autofocus: true, placeholder: `Enter ${Config.pin.length}-digit MPIN` })}
        ${UI.field("Confirm MPIN", "confirm", { ...mpinAttrs, placeholder: "Re-enter MPIN" })}
        <button class="btn">Save MPIN and log in</button>
      </form>
    </section>`;
  }

  /* ---------- inside the violet and red box ---------- */

  const choices = () => `<p class="auth-box__title">Log in with</p>
    <div class="auth-box__choices">
      <button class="auth-choice" data-a="chooseMpin">${UI.icon("keypad")}<span>MPIN</span></button>
      <button class="auth-choice" data-a="chooseFingerprint">${UI.icon("fingerprint")}<span>Fingerprint</span></button>
    </div>`;

  function mpinPanel() {
    const filled = State.login.digits.length;
    const dots = Array.from({ length: Config.pin.length }, (_, i) => `<span class="mpin__dot${i < filled ? " is-filled" : ""}"></span>`).join("");
    const key = (k) => `<button type="button" data-a="mpinKey" data-k="${k}">${k}</button>`;
    return `<p class="auth-box__title">Enter your MPIN</p>
      <div class="mpin__dots" role="img" aria-label="MPIN, ${filled} of ${Config.pin.length} digits entered">${dots}</div>
      <p class="mpin__error" id="mpin-error" role="alert"></p>
      <div class="keypad">
        ${[..."123456789"].map(key).join("")}<span></span>${key(0)}
        <button type="button" data-a="mpinKey" data-k="del" aria-label="Delete">${UI.icon("backspace")}</button>
      </div>
      <button class="link-btn" data-a="backToChoices">Back</button>`;
  }

  const fingerprintPanel = () => `<p class="auth-box__title">Fingerprint</p>
    <div class="fp">
      <button class="fp__sensor" data-a="scanFingerprint" aria-label="Scan fingerprint">${UI.icon("fingerprint")}</button>
      <p id="fp-status" role="status">Touch the sensor to log in.</p>
      ${Biometric.real ? "" : "<small>Demo mode: this browser can’t reach a fingerprint sensor, so the scan is simulated.</small>"}
    </div>
    <button class="link-btn" data-a="backToChoices">Back</button>`;

  const lockedPanel = () => `<div class="locked">
      ${UI.icon("lock")}
      <p class="auth-box__title">Your account is locked</p>
      <p>Verify your number with a one-time code to unlock it.</p>
      <button class="btn" data-a="unlockAccount">Unlock account</button>
    </div>`;

  function loginStep() {
    const phone = Auth.phone();
    const locked = Store.data.users[phone]?.locked;
    const panel = { choose: choices, mpin: mpinPanel, fingerprint: fingerprintPanel }[State.login.mode] || choices;
    return `<section class="auth">
      ${mark}
      <h1 class="auth__title">Welcome to ${Config.brand}</h1>
      <button class="auth__phone" data-a="changeNumber" aria-label="Mobile number ${Fmt.phone(phone)}. Tap to use a different number.">
        ${UI.icon("phone")}<span>${Fmt.phone(phone)}</span>
      </button>
      <div class="auth-box">${locked ? lockedPanel() : panel()}</div>
      ${locked ? "" : '<div class="auth__lock"><button class="link-btn" data-a="lockAccount">Lock my Account</button></div>'}
      <div class="auth__help">
        <button class="link-btn" data-a="help">Help Center</button>
        <button class="link-btn" data-a="forgotMpin">Forgot MPIN?</button>
      </div>
    </section>`;
  }

  Object.assign(UI, {
    helpCenter: () => `<h3>Help Center</h3>
      <details open><summary>How do I log in?</summary><p>Choose MPIN or Fingerprint. First time here? Verify your number with a one-time code and create an MPIN.</p></details>
      <details><summary>I forgot my MPIN</summary><p>Tap “Forgot MPIN?”, verify your number with a one-time code, then create a new MPIN.</p></details>
      <details><summary>How do I turn on fingerprint login?</summary><p>Log in with your MPIN, open My Account and turn on Fingerprint login. Fingerprint works on mobile phones only; on a computer, use your MPIN.</p></details>
      <details><summary>What does Lock my Account do?</summary><p>It stops all logins until you unlock the account with a one-time code.</p></details>
      <p class="mut">Demo app: there is no real support line.</p>`,

    fingerprintNotice: (offerMpin) => `<h3>Use your mobile phone</h3>
      <p>Fingerprint login works on mobile phones only. Open ${Config.brand} on your phone to use your fingerprint, or continue with your MPIN on this device.</p>
      ${offerMpin ? '<button class="btn" data-a="useMpin">Use MPIN instead</button>' : ""}`,
  });

  Views.login = () => {
    if (State.auth) return otpStep();
    const steps = { entry: entryStep, signup: signupStep, profile: profileStep, create: createStep };
    const mode = State.login.mode;
    return steps[mode]?.() || (["choose", "mpin", "fingerprint"].includes(mode) ? loginStep() : entryStep());
  };
})();
