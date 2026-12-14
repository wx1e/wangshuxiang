/* SILVER — a link to a work (…#p-solo-project-2026-4) opens that work's player. Nothing else. */
(function () {
  "use strict";
  function openTarget() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    var d = el.querySelector("details.sv-item"); if (!d || d.open) return;
    d.open = true;
    el.scrollIntoView({ block: "center" });
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();
})();
