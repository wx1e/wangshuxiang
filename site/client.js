/* Small enhancements on top of the finished HTML. The site works without this file. */
(function () {
  "use strict";
  var d = document, bar = d.getElementById("topbar");

  /* past concerts disappear even between rebuilds */
  var now = new Date(), today = now.getFullYear() + "-" + ("0" + (now.getMonth() + 1)).slice(-2) + "-" + ("0" + now.getDate()).slice(-2);
  [].forEach.call(d.querySelectorAll(".event[data-date]"), function (li) { if (li.getAttribute("data-date") < today) li.remove(); });
  [].forEach.call(d.querySelectorAll(".events"), function (ul) { if (!ul.children.length) { var s = ul.closest("section"); if (s) s.hidden = true; } });
  var nexts = [].filter.call(d.querySelectorAll(".hero-next[data-date]"), function (a) { var past = a.getAttribute("data-date") < today; if (past) a.remove(); return !past; });
  nexts.forEach(function (a, i) { a.hidden = i > 0; });

  /* light YouTube embeds: swap the thumbnail for the real player on tap */
  var framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
  // inside someone else's frame (e.g. a preview host) YouTube may be blocked: then the link just opens YouTube
  if (!framed) [].forEach.call(d.querySelectorAll("a.yt-lite[data-yt]"), function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      var f = d.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + a.getAttribute("data-yt") + "?autoplay=1";
      f.title = a.getAttribute("data-title") || "Video";
      f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true;
      var box = d.createElement("div"); box.className = a.className.replace("yt-lite", "yt-on"); box.appendChild(f);
      a.parentNode.replaceChild(box, a); f.focus();
    });
  });

  /* top bar state */
  function onScroll() { bar.classList.toggle("scrolled", window.scrollY > 40); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* phone menu: opens full screen, keeps keyboard focus inside, Esc closes */
  var btn = bar.querySelector(".menu-btn");
  function focusables() { return [].filter.call(bar.querySelectorAll("a[href], button"), function (el) { return el.offsetParent !== null; }); }
  function setMenu(open, restore) {
    bar.classList.toggle("menu-open", open);
    btn.setAttribute("aria-expanded", open);
    btn.textContent = btn.getAttribute(open ? "data-open" : "data-closed");
    d.body.style.overflow = open ? "hidden" : "";
    if (open) { var first = bar.querySelector(".nav a"); if (first) first.focus(); }
    else if (restore) btn.focus();
  }
  if (btn) {
    btn.addEventListener("click", function () { setMenu(!bar.classList.contains("menu-open"), true); });
    [].forEach.call(bar.querySelectorAll(".nav a"), function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    d.addEventListener("keydown", function (e) {
      if (!bar.classList.contains("menu-open")) return;
      if (e.key === "Escape") { setMenu(false, true); return; }
      if (e.key !== "Tab") return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && bar.classList.contains("menu-open")) setMenu(false); });
  }

  /* biography: Full / Short tabs (arrow keys work too) */
  var tabs = [].slice.call(d.querySelectorAll(".bio-tabs [role=tab]"));
  function select(tab) {
    tabs.forEach(function (t) { var on = t === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    [].forEach.call(d.querySelectorAll(".bio[data-variant]"), function (p) { p.hidden = p.getAttribute("data-variant") !== tab.getAttribute("data-bio"); });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length]; select(n); n.focus();
    });
  });

  /* biography: copy text (presenters paste it into programmes) */
  var cp = d.querySelector(".copy-bio"), status = d.querySelector(".bio-meta [role=status]");
  if (cp && navigator.clipboard) {
    cp.addEventListener("click", function () {
      var vis = d.querySelector(".bio[data-variant]:not([hidden])"); if (!vis) return;
      var text = [].map.call(vis.querySelectorAll("p"), function (p) { return p.textContent; }).join("\n\n");
      navigator.clipboard.writeText(text).then(function () {
        cp.textContent = cp.getAttribute("data-done"); if (status) status.textContent = cp.getAttribute("data-done");
        setTimeout(function () { cp.textContent = cp.getAttribute("data-label"); if (status) status.textContent = ""; }, 1800);
      });
    });
  } else if (cp) { cp.hidden = true; }
})();
