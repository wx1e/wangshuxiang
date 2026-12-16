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

/* SILVER — the top bar follows the reader: it tucks away after a deliberate scroll down, returns on a small scroll up,
   ignores the iPhone's bounce at the top and bottom, turns slate over dark bands, and on Home shows her name once
   the large name in the hero has scrolled out of view. Reduced motion: it never tucks away. */
(function () {
  "use strict";
  var d = document, bar = d.getElementById("topbar"); if (!bar) return;
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var last = Math.max(0, window.scrollY), run = 0, ticking = false, home = d.body.classList.contains("page-home");
  function update() {
    ticking = false;
    var max = d.documentElement.scrollHeight - window.innerHeight;
    var y = Math.min(Math.max(0, window.scrollY), Math.max(0, max)), dy = y - last;
    var open = bar.classList.contains("menu-open");
    if (dy && (dy > 0) === (run > 0)) run += dy; else run = dy;
    if (open || y < 120 || calm) bar.classList.remove("tuck");
    else if (run > 56) bar.classList.add("tuck");
    else if (run < -18) bar.classList.remove("tuck");
    if (home) bar.classList.toggle("past", y > window.innerHeight * 0.55);
    var h = bar.offsetHeight, el = d.elementFromPoint(Math.round(window.innerWidth / 2), h + 1);
    bar.classList.toggle("on-dark", !open && !!(el && el.closest && el.closest(".rg-slate, .footer")));
    last = y;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  bar.addEventListener("focusin", function () { bar.classList.remove("tuck"); });
  update();
})();
