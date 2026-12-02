/* VC-MOBILE-01: early native viewport configuration; no CSS transform or gesture interception. */
(function () {
  'use strict';
  var meta = document.querySelector('meta[name="viewport"]');
  if (!meta) return;
  var canvas = 1920;
  var mobile = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches;
  if (!mobile) return;
  var previousWidth = 0;
  function fit() {
    var width = screen.width;
    if (!Number.isFinite(width) || width <= 0 || width === previousWidth) return;
    previousWidth = width;
    var scale = Math.min(1, width / canvas);
    // Chromium's default minimum scale can clamp a narrow phone above fit-to-width.
    // Explicit minimum permits the initial fit; native zoom remains available.
    meta.setAttribute('content', 'width=' + canvas + ', initial-scale=' + scale.toFixed(6) + ', minimum-scale=0.1, maximum-scale=5, user-scalable=yes');
  }
  fit();
  // Only a changed physical screen width resets fit; ordinary zoom/keyboard resize does not.
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', function () { requestAnimationFrame(fit); });
})();
