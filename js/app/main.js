"use strict";

/** Entry point: runs once every other script has loaded. */
Store.load();
Biometric.detect();
Router.render();
Session.resetIdle();
setInterval(Verify.tick, 2000); // finishes reviews when their time is up
