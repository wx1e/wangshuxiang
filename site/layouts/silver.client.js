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

/* SILVER — the top bar follows the reader: it tucks away while reading down, returns on the way up,
   and on Home shows her name once the large name in the hero has scrolled out of view. */
(function () {
  "use strict";
  var d = document, bar = d.getElementById("topbar"); if (!bar) return;
  var last = window.scrollY, ticking = false, home = d.body.classList.contains("page-home");
  function update() {
    ticking = false;
    var y = window.scrollY, open = bar.classList.contains("menu-open");
    if (!open && y > 160 && y > last + 4) bar.classList.add("tuck");
    else if (y < last - 4 || y <= 160 || open) bar.classList.remove("tuck");
    if (home) bar.classList.toggle("past", y > window.innerHeight * 0.55);
    last = y;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  bar.addEventListener("focusin", function () { bar.classList.remove("tuck"); });
  update();
})();
