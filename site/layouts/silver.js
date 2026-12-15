/* SILVER — a cool editorial portfolio. A plug-in layout: render(S, o, H) → { title, topbar, main, footer, pages }.
   Photography first, on a twelve-column grid, placed off-centre. The programmes (performance.programs + the
   groups of performance.media) are index tables; a row with a recording opens to its player.
   Portraits keep their colour; stage photographs are printed as cool duotones.
   Design notes and optional fields: site/layouts/silver.md */
"use strict";

exports.fonts = [["@fontsource/syne", ["500.css", "600.css"]], ["@fontsource-variable/archivo", ["wdth.css"]]];
exports.colors = ["#1c2730", "#e6e8e9"];   // slate, fog

const WORDS = {
  en: { programmes: "Programs", more: "More programs", further: "Further recordings", all: "All programs", index: "Index",
        suites: "Bach cello suites in these programs", lectures: "Lectures", background: "Background", dates: "Dates",
        lessons: "Lessons", performances: "Performances", photograph: "Photograph", albums: "Albums" },
  zh: { programmes: "曲目", more: "更多曲目", further: "其他錄影", all: "全部曲目", index: "索引",
        suites: "這些曲目中的巴赫大提琴組曲", lectures: "講座", background: "背景", dates: "演出日期",
        lessons: "課程", performances: "演出", photograph: "攝影", albums: "專輯" }
};
const ROMAN = ["I", "II", "III", "IV", "V", "VI"];

/* first four-digit year (1900–2099) in a piece of text */
function yearIn(s) { const m = /(?:^|[^\d])((?:19|20)\d{2})(?!\d)/.exec(String(s || "")); return m ? m[1] : ""; }
/* loose comparison key: no accents, no punctuation, lower case */
function norm(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9㐀-鿿]+/g, " ").trim(); }
function slug(s) { return norm(s).replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, ""); }
/* "J.S. Bach" and "Bach" are the same composer; "Cello Sonata" and "Cello Sonata, I. Prologue" the same work */
function sameWork(a, b) {
  const ca = norm(a.c), cb = norm(b.c), wa = norm(a.k), wb = norm(b.k);
  if (!wa || !wb) return false;
  const last = s => s.split(" ").pop();
  const comp = !ca || !cb || ca === cb || last(ca) === last(cb);
  return comp && (wa === wb || (wb.length > 5 && wa.indexOf(wb) === 0) || (wa.length > 5 && wb.indexOf(wa) === 0));
}

exports.render = function (S, o, H) {
  const { t, L, esc, T, has, u, ext, list, paras, href, fmt, img, P, TE, PE, AB, CO, PR, page, lang } = H;
  // "A · B · C" lists: each short item stays on one line (up to 30 characters, e.g. "History of the Cello" (2027))
  // "Degree — Institution, year": the part after the dash stays whole, so the line breaks at the dash
  const dash = s => { const k = String(s).lastIndexOf(" — "); if (k < 0) return s; const tail = String(s).slice(k + 3); return tail.replace(/<[^>]+>/g, "").length <= 36 ? String(s).slice(0, k) + ' — <span class="sv-nw">' + tail + "</span>" : s; };
  const keep = s => String(s).split(" · ").map(x => x.replace(/<[^>]+>/g, "").length <= 30 ? '<span class="sv-nw">' + x + "</span>" : x).join(" · ");
  const W = k => (WORDS[lang] && WORDS[lang][k]) || WORDS.en[k] || k;
  const pair = s => { const x = H.splitTitle({ title: s }); return { c: x[0], k: x[1] }; };

  /* ---------- the book: every programme, with its works and their recordings ---------- */
  const book = [];
  (PE.programs || []).forEach(p => {
    const title = t(p.title); if (!title && !has(p.works)) return;
    const ev = H.allEv.filter(e => t(e.title) && norm(t(e.title)) === norm(title))[0];
    book.push({ title, forces: t(p.forces), note: t(p.description), duration: t(p.duration), listed: true,
      year: String(p.year || yearIn(title) || (ev ? ev.date.slice(0, 4) : "")), works: (p.works || []).map(w => Object.assign(pair(w), { m: null })) });
  });
  const groups = [], byGroup = {};
  (H.media || []).filter(m => m && (m.url || t(m.title))).forEach(m => { const g = t(m.group); if (!byGroup[g]) { byGroup[g] = []; groups.push(g); } byGroup[g].push(m); });
  groups.forEach(g => {
    const items = byGroup[g].map(m => Object.assign(pair(m.title), { m: m.url ? m : null }));
    const pr = g && book.filter(b => b.listed && norm(b.title) === norm(g))[0];
    if (!pr) { book.push({ title: g || L("video"), forces: "", note: "", duration: "", year: yearIn(g), works: items }); return; }
    items.forEach(it => { const w = pr.works.filter(x => !x.m && sameWork(x, it))[0]; if (w) w.m = it.m; else pr.works.push(it); });
  });
  const ids = {};
  book.forEach((b, i) => {
    let id = "p-" + (slug(b.title) || i + 1); ids[id] = (ids[id] || 0) + 1; if (ids[id] > 1) id += "-" + ids[id];
    b.id = id; b.works.forEach((w, j) => { w.id = id + "-" + (j + 1); w.year = b.year; });
  });
  const years = book.map(b => b.year).filter((y, i, a) => y && a.indexOf(y) === i).sort().reverse();
  const undated = book.filter(b => !b.year);
  const inYear = y => book.filter(b => b.year === y);
  const current = years.length ? inYear(years[0]) : book.slice(0, 2);
  const rest = book.filter(b => current.indexOf(b) < 0);

  /* the Bach cello suites that appear in the book, by number (found in the data, never written here) */
  const suites = {};
  book.forEach(b => b.works.forEach(w => {
    const m = /\bbach\b/i.test(w.c) && /cello suite\s+no\.?\s*([1-6])\b/i.exec(w.k);
    if (m && !suites[m[1]]) suites[m[1]] = w;
  }));
  const suiteCount = Object.keys(suites).length;

  const lectures = (H.projects || []).filter(p => /\blectures?\b/i.test(t(p.description) + " " + t(p.title)) || /講座/.test(t(p.description) + t(p.title)));
  const listen = H.listen || [];

  const PAGES = {
    home: true,
    biography: has(AB.bio) || has(AB.bioLong),
    recordings: has(book) || has(S.recordings) || has(listen) || has(S.repertoire),
    teaching: has(TE.offers) || has(TE.intro),
    contact: true
  };
  const NAV = ["biography", "recordings", "teaching", "contact"].filter(k => PAGES[k]);
  const ownLabel = k => S.labels && S.labels[k] != null && t(S.labels[k]);
  const navLabel = k => k === "recordings" && !ownLabel("recordings") && has(book) ? W("programmes") : L(k);

  /* ---------- parts ---------- */
  /* fine-line icons, drawn inline; an icon-only link always carries its name for screen readers */
  const svg = d => '<svg class="sv-i" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="' + d + '"/></svg>';
  const ICON = { arrow: svg("M3 10h14M12 5l5 5-5 5"), down: svg("M10 3v11M5.500 9.500 10 14l4.500-4.500M4 17h12"), up: svg("M10 17V3M5 8l5-5 5 5"), mail: svg("M3 5h14v10H3zM3 5.500l7 5.500 7-5.500"),
    long: '<svg class="sv-i" viewBox="0 0 40 20" width="40" height="20" aria-hidden="true" focusable="false"><path d="M1 10h37M33 5l5 5-5 5"/></svg>' };
  const go = (url, label, x, icon) => '<a class="sv-go" href="' + url + '"' + (x || "") + ">" + esc(label) + ICON[icon || "arrow"] + "</a>";
  const goi = (url, label, x, icon) => '<a class="sv-ib" href="' + url + '"' + (x || "") + ' aria-label="' + esc(label) + '">' + ICON[icon || "arrow"] + "</a>";
  /* stocks: fog (light), concrete (mid), slate (deep). Each band is set on one of them. */
  const band = (stock, inner, cls) => inner ? '<div class="sv-band rg-' + stock + (cls ? " " + cls : "") + '">' + inner + "</div>" : "";
  const STOCK = { slate: "--slate", fog: "--fog", concrete: "--concrete" };
  /* stage photographs: press.photos that are not already the home or biography picture */
  const used = [P.heroImage || P.portrait, AB.photo].filter(Boolean);
  const plates = (PR.photos || []).filter(ph => ph && ph.src && used.indexOf(ph.src) < 0 && ph.band !== false);
  const cap = ph => t(ph.credit) ? '<figcaption class="sv-credit">' + esc(W("photograph")) + " © " + T(ph.credit) + "</figcaption>" : "";
  /* a duotone plate placed on the grid */
  const plate = (i, cls, sizes) => { const ph = plates[i]; if (!ph) return "";
    return '<figure class="sv-plate' + (cls ? " " + cls : "") + '"><div class="sv-duo">' + img(ph.src, { alt: t(ph.alt || P.name), sizes: sizes || "(max-width: 900px) 100vw, 60vw", style: "object-position:" + (ph.focus || "center 40%") }) + "</div>" + cap(ph) + "</figure>"; };
  /* a plate in a row of its own, pushed to one side of the grid and off its edge */
  const plateRow = (i, side) => plates[i] ? '<div class="sv-platerow sv-platerow-' + side + '">' + plate(i, "", "(max-width: 900px) 100vw, 66vw") + "</div>" : "";
  let lastStock = "fog";
  function finish(main) { main.replace(/class="sv-band rg-(\w+)/g, (m, a) => { lastStock = a; return m; }); return main; }
  let secN = 0;
  /* a section on the grid: its label in the margin column, its content in the wide column */
  function sec(title, inner, cls, hx, quiet) {
    if (!inner) return "";
    const id = "sv-s" + (++secN);
    return '<section class="sv-sec' + (cls ? " " + cls : "") + '" aria-labelledby="' + id + '"><' + (hx || "h2") + ' class="' + (quiet ? "sr-only" : "sv-cap sv-sec-h") + '" id="' + id + '">' + esc(title) + "</" + (hx || "h2") + '><div class="sv-sec-b">' + inner + "</div></section>";
  }
  const head = (title, inner, cls) => '<div class="sv-band rg-fog sv-band-head' + (cls ? " " + cls : "") + '"><header class="sv-head"><h1 class="sv-h1">' + esc(title) + "</h1>" + (inner || "") + "</header></div>";
  const two = n => (n < 10 ? "0" : "") + n;

  /* one programme as an index table: position, composer, work; a row with a recording opens */
  function table(b, hx) {
    const sub = [b.forces, b.duration].filter(Boolean);
    return '<article class="sv-table" id="' + b.id + '"><header class="sv-table-h"><' + hx + ' class="sv-title">' + esc(b.title) + "</" + hx + ">" +
      (has(sub) ? '<p class="sv-cap sv-forces">' + sub.map(esc).join(", ") + "</p>" : "") + "</header>" +
      (has(b.works) ? '<ol class="sv-rows">' + b.works.map((w, i) => {
        const line = '<span class="sv-no" aria-hidden="true">' + two(i + 1) + "</span>" +
          '<span class="sv-comp">' + esc(w.c) + "</span>" + (w.c ? '<span class="sr-only">: </span>' : "") + '<span class="sv-piece">' + esc(w.k) + "</span>";
        return w.m ? '<li class="sv-row" id="' + w.id + '"><details class="sv-item"><summary>' + line + '<span class="sv-mark" aria-hidden="true"></span></summary>' +
            '<div class="sv-player">' + H.mediaEmbed(w.m) + "</div></details></li>"
          : '<li class="sv-row" id="' + w.id + '"><p class="sv-line">' + line + "</p></li>";
      }).join("") + "</ol>" : "") +
      (b.note ? '<p class="sv-note">' + esc(b.note) + "</p>" : "") + "</article>";
  }
  const yearSec = (label, items, capt) => !has(items) ? "" :
    '<section class="sv-year" aria-label="' + esc((capt ? capt + " " : "") + label) + '"><h2 class="sv-yr' + (/^\d{4}$/.test(label) ? "" : " sr-only") + '">' +
    (capt ? '<span class="sr-only">' + esc(capt) + " </span>" : "") + '<span class="sv-yr-n">' + esc(label) + '</span></h2><div class="sv-tables">' + items.map(b => table(b, "h3")).join("") + "</div></section>";

  /* the six suites as a strip of six cells: the ones in the programmes are marked and lead to their row */
  const suiteRow = () => suiteCount < 2 || !PAGES.recordings ? "" :
    '<section class="sv-suites" aria-labelledby="sv-suites-h"><h2 class="sv-cap" id="sv-suites-h"><span aria-hidden="true">' + esc((suites[Object.keys(suites)[0]] || {}).c || "") + '</span><span class="sr-only">' + esc(W("suites")) + '</span></h2><ol class="sv-six">' +
    ROMAN.map((r, i) => { const w = suites[i + 1];
      return w ? '<li class="sv-on"><a href="' + href("recordings", w.id) + '" aria-label="' + esc(w.c + " — " + w.k + (w.year ? ", " + w.year : "")) + '"><span class="sv-num">' + r + "</span>" +
          (w.year ? '<span class="sv-when">' + esc(w.year) + "</span>" : "") + "</a></li>"
        : '<li class="sv-off"><span class="sv-num">' + r + "</span></li>"; }).join("") + "</ol></section>";

  /* index of the other programmes, by year */
  function index(items) {
    if (!has(items)) return "";
    const ys = years.filter(y => items.some(b => b.year === y)).concat(items.some(b => !b.year) ? [""] : []);
    return '<dl class="sv-index">' + list(ys, y => '<div class="sv-ix-row"><dt class="sv-ix-yr">' + (y ? esc(y) : '<span class="sr-only">' + esc(W("further")) + "</span>") + "</dt>" +
      list(items.filter(b => b.year === y), b => '<dd><a href="' + href("recordings", b.id) + '">' + T(b.title) + "</a>" +
        (b.forces ? '<span class="sv-ix-forces">' + esc(b.forces) + "</span>" : "") + "</dd>") + "</div>") + "</dl>";
  }

  function eventItem(e, hx) {
    const venue = t(e.venue) || t(e.place), city = t(e.city);
    return '<li class="event" data-date="' + esc(e.date) + '"><time datetime="' + esc(e.date) + (e.time ? "T" + esc(e.time) : "") + '">' +
      esc(fmt(e.date, { day: "numeric", month: "long", year: "numeric" })) + (e.time ? '<span class="ev-time">' + esc(e.time) + "</span>" : "") + "</time>" +
      '<div class="ev-main">' + (e.title ? "<" + hx + ' class="ev-title">' + T(e.title) + "</" + hx + ">" : "") +
        (e.with || e.program ? '<p class="ev-with">' + T(e.with || e.program) + "</p>" : "") +
        (has(e.works) ? '<ul class="ev-works">' + list(e.works, x => "<li>" + H.workLine(x) + "</li>") + "</ul>" : "") + "</div>" +
      '<div class="ev-where"><p>' + esc(venue) + (city ? '<span class="ev-city">' + esc(city) + "</span>" : "") + "</p>" +
        (e.link ? "<p>" + go(u(e.link), L("tickets"), ext(e.link) + ' aria-label="' + esc(L("tickets") + ": " + t(e.title || venue)) + '"') + "</p>" : "") + "</div></li>";
  }
  const quotes = items => '<div class="sv-quotes">' + list(items, q => '<figure class="sv-quote"><blockquote><p>' + T(q.quote) + "</p></blockquote><figcaption>" +
    T(q.source) + (q.date ? ", " + T(q.date) : "") + "</figcaption></figure>") + "</div>";
  const credit = c => t(c) ? '<figcaption class="sv-credit">' + esc(W("photograph")) + " © " + T(c) + "</figcaption>" : "";

  /* ---------- pages ---------- */
  const RENDER = {
    home() {
      const src = P.heroImage || P.portrait;
      const id = '<div class="sv-id"><p class="sv-cap sv-role">' + (t(P.title) ? "<span>" + T(P.title) + "</span>" : "") + (t(P.location) ? "<span>" + T(P.location) + "</span>" : "") + "</p>" +
        '<h1 class="sv-name" style="--n:' + Math.max(4, ...t(P.name).split(/\s+/).map(x => x.length)) + '">' +
        (P.wordmark ? H.nameMark("wordmark sv-wordmark") : t(P.name).split(/\s+/).map(x => '<span class="sv-w">' + esc(x) + "</span>").join(" ")) + "</h1></div>";
      const photo = src ? '<figure class="sv-hero-pic">' + img(src, { alt: t(P.heroAlt || P.name), sizes: "(max-width: 900px) 100vw, 58vw", priority: true,
        style: "object-position:" + (P.heroFocus || "center 30%") }) + credit(P.heroCredit) + "</figure>" : "";
      const hero = '<div class="sv-hero' + (photo ? "" : " sv-hero-bare") + '">' + photo + id + "</div>";
      const stmt = has(P.statement) ? '<div class="sv-stmt">' + H.statementHtml("statement sv-statement") + "</div>" : "";
      const dates = has(H.upcoming) ? sec(W("dates"), '<ul class="events">' + list(H.upcoming, e => eventItem(e, "h3")) + "</ul>", "sv-sec-dates") : "";
      const now = years.length ? yearSec(years[0], current, W("programmes")) : yearSec(W("programmes"), current);
      const more = has(rest) ? '<section class="sv-more-ix" aria-labelledby="sv-more-h"><h2 class="sr-only" id="sv-more-h">' + esc(W("more")) + "</h2>" + index(rest) +
        '<p class="sv-more">' + goi(href("recordings"), W("all"), ' class="sv-ib sv-ib-long"', "long").replace('class="sv-ib" ', "") + "</p></section>" : "";
      const side = suiteRow() + more;
      const pic = plate(0, "sv-plate-a");
      const compose = pic || side ? '<div class="sv-compose' + (pic ? "" : " sv-compose-bare") + '">' + pic + (side ? '<div class="sv-compose-side">' + side + "</div>" : "") + "</div>" : "";
      const bio = has(AB.bio) || has(AB.intro) ? sec(L("biography"), '<div class="sv-lead">' + paras(H.homeIntro()) + "</div>" +
        (PAGES.biography ? '<p class="sv-more">' + goi(href("biography"), L("readBio"), ' class="sv-ib sv-ib-long"', "long").replace('class="sv-ib" ', "") + "</p>" : ""), "sv-sec-bio", "h2", true) : "";
      const projects = has(H.projects) ? sec(L("projects"), H.projectList("h3"), "sv-sec-projects", "h2", true) : "";
      return band("fog", hero + stmt, "sv-band-hero") + band("fog", dates) + band("slate", now) + band("fog", compose) + band("concrete", bio + projects);
    },

    biography() {
      const hasLong = has(AB.bioLong), both = has(AB.bio) && hasLong;
      /* the short text is what is shown; the full text opens from its tab */
      const tabs = both ? '<div class="bio-tabs" role="tablist" aria-label="' + esc(L("biography")) + '">' +
        '<button type="button" role="tab" id="tab-short" aria-controls="bio-short" aria-selected="true" data-bio="short">' + esc(L("short")) + "</button>" +
        '<button type="button" role="tab" id="tab-long" aria-controls="bio-long" aria-selected="false" tabindex="-1" data-bio="long">' + esc(L("long")) + "</button></div>" : "";
      const upd = AB.bioUpdated ? fmt(AB.bioUpdated.length === 7 ? AB.bioUpdated + "-01" : AB.bioUpdated, { month: "long", year: "numeric" }) : "";
      const dl = (AB.downloads || []).concat(PR.files || []); if (AB.resume) dl.push({ label: L("resume"), file: AB.resume }); if (PR.kit) dl.push({ label: L("kit"), file: PR.kit });
      const photo = AB.photo ? '<figure class="sv-portrait">' + img(AB.photo, { alt: t(AB.photoAlt || P.name), sizes: "(max-width: 900px) 100vw, 42vw", priority: true }) + credit(AB.photoCredit) + "</figure>" : "";
      const text = '<div class="sv-bio">' + tabs +
        (has(AB.bio) ? '<div class="bio sv-text" id="bio-short"' + (both ? ' role="tabpanel" aria-labelledby="tab-short"' : "") + ' data-variant="short">' + paras(AB.bio) + "</div>" : "") +
        (hasLong ? '<div class="bio sv-text" id="bio-long"' + (both ? ' role="tabpanel" aria-labelledby="tab-long"' : "") + ' data-variant="long"' + (has(AB.bio) ? " hidden" : "") + ">" + paras(AB.bioLong) + "</div>" : "") +
        '<div class="bio-meta"><button class="copy-bio" type="button" data-label="' + esc(L("copy")) + '" data-done="' + esc(L("copied")) + '">' + esc(L("copy")) + "</button>" +
        (upd ? "<span>" + esc(L("updated")) + " " + esc(upd) + "</span>" : "") + '<span class="sr-only" role="status" aria-live="polite"></span></div>' +
        '<p class="bio-note">' + esc(L("bioNote")) + "</p></div>";
      const groups = (AB.credentials || []).map(c => ({ h: t(c.heading), items: (c.items || []).map(t) })).concat(has(PE.venues) ? [{ h: L("venues"), items: PE.venues.map(t) }] : []);
      const creds = has(groups) ? '<dl class="sv-dl">' + list(groups, c => "<div><dt class=\"sv-cap\">" + esc(c.h) + "</dt>" + list(c.items, i => "<dd>" + dash(T(i)) + "</dd>") + "</div>") + "</dl>" : "";
      // press.photoGrid: false hides the photo grid on Biography (photos still appear as stage bands; offer them as one ZIP via press.files)
      const photos = has(PR.photos) && PR.photoGrid !== false ? '<ul class="sv-photos">' + list(PR.photos, ph => "<li>" + img(ph.src, { alt: t(ph.alt || P.name), sizes: "(max-width: 720px) 45vw, 240px" }) +
        '<p class="pp-meta">' + (ph.credit ? "<span>© " + T(ph.credit) + "</span>" : "") + goi(u(ph.hires || ph.src), L("hires") + ": " + t(ph.alt || P.name), " download", "down") + "</p></li>") + "</ul>" : "";
      return head(L("biography")) + band("fog", '<div class="sv-split' + (photo ? "" : " sv-split-bare") + '">' + photo + text + "</div>", "sv-band-split") +
        band("slate", sec(L("reviews"), has(PR.quotes) ? quotes(PR.quotes) : "")) +
        band("concrete", plateRow(2, "l") + sec(W("background"), creds)) +
        // photos marked gallery: true close the page: natural colour, a hairline frame set off the photo, her city as a quiet label; no downloads
        band("fog", (PR.photoGrid === false && (PR.photos || []).some(ph => ph && ph.gallery) ? '<div class="sv-gallery">' + (t(P.location) ? '<p class="sv-cap sv-gal-l" aria-hidden="true">' + T(P.location) + "</p>" : "") + list((PR.photos || []).filter(ph => ph && ph.gallery).slice(0, 2), ph => '<figure class="sv-gal"><div class="sv-gal-f">' + img(ph.src, { alt: t(ph.alt || P.name), sizes: "(max-width: 900px) 92vw, 30vw" }) + "</div>" + (t(ph.credit) ? '<figcaption class="sv-credit">' + esc(W("photograph")) + " © " + T(ph.credit) + "</figcaption>" : "") + "</figure>") + "</div>" : "") +
          sec(L("photos"), photos) +
          sec(L("downloads"), has(dl) ? '<ul class="sv-lines">' + list(dl, d => "<li>" + go(u(d.file), t(d.label), " download", "down") + "</li>") + "</ul>" : ""));
    },

    recordings() {
      const tracks = has(listen) ? sec(L("audio"), list(listen, x => '<figure class="sv-listen"><figcaption>' + T(x.title) + (x.duration ? '<span class="sv-dur">' + T(x.duration) + "</span>" : "") +
        (t(x.note) ? '<span class="sv-listen-note">' + T(x.note) + "</span>" : "") + "</figcaption>" +
        '<audio controls preload="none" src="' + u(x.file) + '" aria-label="' + T(x.title) + '"></audio></figure>')) : "";
      const albums = has(S.recordings) ? sec(W("albums"), '<ul class="sv-albums">' + list(S.recordings, r => "<li>" +
        (r.cover ? img(r.cover, { alt: "", sizes: "160px" }) : "") + '<p class="sv-album-t">' + (r.url ? '<a href="' + u(r.url) + '"' + ext(r.url) + ">" + T(r.title) + "</a>" : T(r.title)) + "</p>" +
        (t(r.detail) ? '<p class="sv-album-d">' + T(r.detail) + "</p>" : "") + "</li>") + "</ul>") : "";
      const rep = has(S.repertoire) ? sec(L("repertoire"), '<div class="sv-rep">' + list(S.repertoire, g => '<div><h3 class="sv-cap">' + T(g.heading) + '</h3><ul class="sv-lines">' +
        list(g.items, i => "<li>" + H.workLine(i) + "</li>") + "</ul></div>") + "</div>") : "";
      /* contents: every programme, as jump links */
      const toc = book.length > 2 ? '<nav class="sv-toc" aria-label="' + esc(W("index")) + '"><ol>' + list(years.map(y => inYear(y)).concat([undated]).reduce((a, x) => a.concat(x), []), b =>
        '<li><a href="#' + b.id + '"><span class="sv-toc-y">' + esc(b.year || "") + "</span><span>" + esc(b.title) + "</span></a></li>") + "</ol></nav>" : "";
      const first = years.length ? band("slate", yearSec(years[0], inYear(years[0]))) : "";
      const second = years.length > 1 ? band("fog", yearSec(years[1], inYear(years[1])) + plateRow(1, "r")) : band("fog", plateRow(1, "r"));
      const later = band("concrete", list(years.slice(2), y => yearSec(y, inYear(y))));
      const loose = has(undated) ? band("fog", years.length ? yearSec(W("further"), undated) : '<div class="sv-year sv-year-bare"><div class="sv-tables">' + undated.map(b => table(b, "h2")).join("") + "</div></div>") : "";
      return head(navLabel("recordings"), toc) + band("fog", tracks) + first + second + later + loose + band("fog", suiteRow() ? '<div class="sv-sec sv-sec-suites"><div class="sv-sec-b">' + suiteRow() + "</div></div>" : "") + band("fog", albums + rep);
    },

    teaching() {
      const offers = has(TE.offers) ? '<ul class="sv-offers">' + list(TE.offers, f => '<li><h2 class="sv-offer-t">' + T(f.name) + "</h2>" +
        '<p class="sv-cap sv-offer-who">' + keep(T(f.who)) + "</p>" +
        '<p class="sv-offer-f">' + keep([t(f.format), t(f.length), t(f.price)].filter(Boolean).map(esc).join(" · ")) + "</p></li>") + "</ul>" +
        '<div class="sv-cta">' + (t(TE.trialNote) ? "<p>" + T(TE.trialNote) + "</p>" : "") + '<p class="sv-more">' + go(H.inquiryHref("lessonInquiry"), L("trial")) + "</p></div>" : "";
      const lect = has(lectures) ? '<ul class="sv-lect">' + list(lectures, p => '<li><span class="sv-cap sv-lect-y">' + T(p.dates) + '</span><span class="sv-lect-t">' + (p.link ? '<a href="' + u(p.link) + '"' + ext(p.link) + ">" + T(p.title) + "</a>" : T(p.title)) + "</span>" +
        '<span class="sv-lect-d">' + T(p.with) + "</span></li>") + "</ul>" : "";
      const pic = plate(2, "sv-plate-b", "(max-width: 900px) 100vw, 36vw");
      return head(L("teaching"), t(TE.intro) ? '<div class="sv-lead"><p>' + T(TE.intro) + "</p></div>" : "") +
        band("fog", offers || pic ? '<div class="sv-teach' + (pic ? "" : " sv-teach-bare") + '">' + pic + '<div class="sv-teach-b">' + offers + "</div></div>" : "") +
        band("slate", sec(W("lectures"), lect)) +
        band("fog", sec(L("approach"), has(TE.approach) ? '<ul class="sv-lines">' + list(TE.approach, a => "<li>" + T(a) + "</li>") + "</ul>" : "") +
        sec(L("faq"), has(TE.faq) ? '<div class="sv-faq">' + list(TE.faq, f => "<details><summary>" + T(f.q) + "</summary><p>" + T(f.a) + "</p></details>") + "</div>" : "") +
        sec(L("studentWords"), has(S.testimonials) ? quotes(S.testimonials.map(x => ({ quote: x.quote, source: x.who }))) : ""));
    },

    contact() {
      const perf = (t(PE.intro) || has(book) || PE.riderLink) ? (t(PE.intro) ? '<div class="sv-text"><p>' + T(PE.intro) + "</p></div>" : "") +
        '<ul class="sv-lines sv-doors">' + (CO.formEndpoint ? "" : "<li>" + go(H.inquiryHref("bookingInquiry"), L("request")) + "</li>") +
        (has(book) && PAGES.recordings ? "<li>" + go(href("recordings"), navLabel("recordings")) + "</li>" : "") +
        (PE.riderLink ? "<li>" + go(u(PE.riderLink), L("rider"), ext(PE.riderLink)) + "</li>" : "") + "</ul>" : "";
      const teach = PAGES.teaching ? '<ul class="sv-lines sv-doors">' + (CO.formEndpoint ? "" : "<li>" + go(H.inquiryHref("lessonInquiry"), L("lessonInquiry")) + "</li>") + "<li>" + go(href("teaching"), L("teaching")) + "</li></ul>" : "";
      return head(L("contact")) + band("fog", '<div class="sv-contact">' + H.contactBody() + "</div>" +
        sec(W("performances"), perf, "sv-sec-doors", "h2", true) + sec(W("lessons"), teach, "sv-sec-doors", "h2", true));
    },

    notfound() {
      return head(L("notFound"), '<p class="sv-more">' + goi(href("home"), L("goHome"), ' class="sv-ib sv-ib-long"', "long").replace('class="sv-ib" ', "") + "</p>", "sv-band-lost");
    }
  };

  /* ---------- frame ---------- */
  const topbar = '<a class="brand" href="' + href("home") + '">' + T(P.name) + "</a>" +
    '<nav class="nav" id="site-nav" aria-label="' + esc(L("mainNav")) + '">' +
    list(NAV, k => '<a href="' + href(k) + '"' + (k === page ? ' aria-current="page"' : "") + ">" + esc(navLabel(k)) + "</a>") + "</nav>" + H.langSwitchHtml() +
    '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-open="' + esc(L("close")) + '" data-closed="' + esc(L("menu")) + '">' + esc(L("menu")) + "</button>";

  const main = finish((RENDER[page] || RENDER.notfound)());
  const footer = (lastStock !== "slate" ? '<div class="sv-foot-ramp" style="--from:var(' + STOCK[lastStock] + ')"></div>' : "") + '<div class="sv-foot"><p class="footer-name">' + T(P.name) + "</p>" +
    '<ul class="sv-foot-links">' + (CO.email ? "<li>" + goi("mailto:" + esc(CO.email), CO.email, "", "mail") + "</li>" : "") +
    list(CO.social, x => '<li><a class="sv-foot-soc" href="' + u(x.url) + '"' + ext(x.url) + ">" + T(x.label) + "</a></li>") +
    "<li>" + goi("#topbar", L("backTop"), "", "up") + "</li></ul>" +
    '<p class="footer-copy">© ' + o.year + " " + T(P.name) + "</p></div>";

  const title = page === "home" ? H.metaTitle : page === "notfound" ? t(P.name) : navLabel(page) + " — " + t(P.name);
  return { title, topbar, main, footer, pages: ["home", "biography", "recordings", "teaching", "contact"].filter(p => PAGES[p]) };
};
