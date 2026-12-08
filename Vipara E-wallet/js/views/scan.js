"use strict";

/** Scan QR: the camera is the only way in. It reads the QR live, or takes a picture of it. */
Views.scan = () => `<h2>Scan QR</h2>
  <div class="card scan">
    <div class="scan__frame" id="scan-frame" hidden>
      <video id="cam" playsinline muted></video>
      <span class="scan__guide" aria-hidden="true"></span>
    </div>
    <p class="mut" id="scan-note">Point your camera at a ${Config.brand} QR code. It reads the code by itself, or you can take a picture of it.</p>
    <button class="btn" data-a="startScan" id="scan-start">${UI.icon("scan")} Open camera</button>
    <button class="btn sec mt" data-a="snapScan" id="scan-snap" hidden>${UI.icon("scan")} Take picture</button>
  </div>`;
