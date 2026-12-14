/* Page renderer — turns content.js data into finished HTML. Runs at build time (Node).
   You shouldn't need to edit this file. */
"use strict";
const fs = require("fs"), path = require("path");
/* Plug-in layouts: a theme can bring its own page structure in site/layouts/<theme>.js
   (exports render(S, o, H) → same result shape as below, plus optional `fonts`, `colors`, `pages`). */
function loadLayout(theme) {
  const p = path.join(__dirname, "layouts", theme + ".js");
  return fs.existsSync(p) ? require(p) : null;
}

const LABELS = {
  en: {
    home: "Home", biography: "Biography", recordings: "Recordings", teaching: "Teaching", contact: "Contact",
    performance: "Performance", events: "Upcoming", about: "About", repertoire: "Repertoire", press: "Press",
    discography: "Discography", learn: "Learn with me", book: "Book a performance",
    who: "For", format: "Format", length: "Length", price: "Rate",
    approach: "How I teach", faq: "Questions", trial: "Book a trial lesson",
    programs: "Recital programs", listen: "Watch & listen", venues: "Selected venues",
    rider: "Technical rider", request: "Booking enquiry", resume: "Download résumé",
    lessonInquiry: "Lesson inquiry", bookingInquiry: "Booking inquiry",
    name: "Name", email: "Email", message: "Message", send: "Send",
    kind: "I'm asking about", kindLesson: "Lessons", kindBooking: "A performance", kindOther: "Something else",
    tickets: "Tickets", details: "More", next: "Next", latest: "Latest release", readBio: "Read biography",
    allRecordings: "All recordings", watch: "Watch", allVideos: "All videos", moreProjects: "Earlier and more", pieces: "pieces", downloads: "Downloads", photos: "Photos", hires: "High-res",
    kit: "Press kit (all files)", management: "Management", general: "General enquiries", pressContact: "Press",
    short: "Short", long: "Full", copy: "Copy text", copied: "Copied", updated: "Updated",
    bioNote: "Please use this biography without changes. Contact us for other lengths.",
    reviews: "Reviews", video: "Video", audio: "Audio", photoCredit: "Photo",
    studentWords: "From students & parents", menu: "Menu", close: "Close",
    skip: "Skip to content", mainNav: "Main", footerNav: "Footer", backTop: "Back to top",
    langName: "English",
    notFound: "This page doesn't exist.", goHome: "Go to the home page",
    emptyMedia: "Paste a YouTube, Vimeo or SoundCloud link in content.js", projects: "Projects", playVideo: "Play video"
  },
  zh: {
    home: "首頁", biography: "簡歷", recordings: "錄音", teaching: "教學", contact: "聯絡",
    performance: "演出", events: "近期演出", about: "關於", repertoire: "曲目", press: "媒體",
    discography: "唱片", learn: "預約課程", book: "演出邀約",
    who: "對象", format: "形式", length: "時長", price: "收費",
    approach: "教學理念", faq: "常見問題", trial: "預約試堂",
    programs: "獨奏會曲目", listen: "影音", venues: "演出場地",
    rider: "技術需求", request: "演出邀約", resume: "下載履歷",
    lessonInquiry: "課程查詢", bookingInquiry: "演出邀約",
    name: "姓名", email: "電郵", message: "訊息", send: "送出",
    kind: "查詢類別", kindLesson: "課程", kindBooking: "演出", kindOther: "其他",
    tickets: "購票", details: "詳情", next: "下一場", latest: "最新專輯", readBio: "閱讀簡歷",
    allRecordings: "全部錄音", watch: "觀看", allVideos: "全部影片", moreProjects: "更多與過往", pieces: "首", downloads: "下載", photos: "照片", hires: "高解析度",
    kit: "媒體資料包（全部檔案）", management: "經理人", general: "一般查詢", pressContact: "媒體查詢",
    short: "簡短", long: "完整", copy: "複製文字", copied: "已複製", updated: "更新",
    bioNote: "請勿修改本簡歷內容；如需其他長度版本請與我們聯絡。",
    reviews: "評論", video: "影片", audio: "音訊", photoCredit: "攝影",
    studentWords: "學生與家長的話", menu: "選單", close: "關閉",
    skip: "跳至內容", mainNav: "主選單", footerNav: "頁尾選單", backTop: "回到頂部",
    langName: "中文",
    notFound: "找不到此頁面。", goHome: "回到首頁",
    emptyMedia: "在 content.js 貼上 YouTube / Vimeo / SoundCloud 連結"
  }
};

const MULTI_THEMES = ["artist"];
const PAGES_MULTI = ["home", "biography", "recordings", "teaching", "contact"];
const HERO_KIND = { artist: "hero", stage: "hero", studio: "portrait", recital: "portrait" };

function render(S, o) {
  const theme = o.theme, lang = o.lang, page = o.page;
  const LAYOUT = loadLayout(theme);
  const MULTI = MULTI_THEMES.includes(theme) || !!LAYOUT;
  const P = S.person || {}, TE = S.teaching || {}, PE = S.performance || {}, AB = S.about || {},
        CO = S.contact || {}, PR = S.press || {};

  /* ---------- helpers ---------- */
  const t = v => v == null ? "" : (typeof v === "string" || typeof v === "number") ? String(v)
            : (v[lang] != null ? v[lang] : (v.en != null ? v.en : ""));
  const L = k => (S.labels && S.labels[k] != null && t(S.labels[k])) || (LABELS[lang] && LABELS[lang][k]) || LABELS.en[k] || k;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // typographic glue for short display strings (titles, credits, captions): keeps "Op. 129", "No. 5", "J.S. Bach",
  // a trailing year or "(2027)" and a short last word with the word before, so no line ends on a stranded scrap.
  // Long running text (bios, notes) is left alone and wrapped by CSS (text-wrap: pretty) instead.
  const NB = "\u00a0";
  const glue = s => {
    if (!s || s.length > 140 || /^(https?:|mailto:)/.test(s) || s.indexOf(" ") < 0) return s;
    s = s.replace(/\b(No|Nos|Op|BWV|K|Hob|D|RV|S|WoO)\.\s+(?=[\dIVX])/g, "$1." + NB)
         .replace(/\b([A-Z])\.\s?([A-Z])\.\s+(?=[A-Z])/g, "$1.$2." + NB)
         .replace(/\s+(\(?\d{4}(?:[–-]\d{2,4})?\)?[.,]?)$/, NB + "$1")
         .replace(/\s+([^\s]+)$/, (m, w) => (s.split(" ").length > 2 && (w.length <= 7 || (s.length <= 60 && w.length <= 12)) ? NB : " ") + w);
    return s;
  };
  const T = v => esc(glue(t(v)));
  const has = a => Array.isArray(a) ? a.length > 0 : !!t(a);
  const isExt = u => /^(https?:|mailto:|tel:)/i.test(u);
  const u = p => { p = String(p || ""); if (!p) return "#"; if (isExt(p) || p[0] === "#") return esc(p); return esc(o.base + p.replace(/^\.?\//, "")); };
  const ext = p => /^https?:/i.test(p || "") ? ' target="_blank" rel="noopener"' : "";
  const list = (a, fn) => (a || []).map(fn).join("");
  const paras = v => t(v).split(/\n\s*\n/).filter(Boolean).map(p => "<p>" + esc(p.trim()) + "</p>").join("");
  const href = (pg, hash) => o.pageHref(pg, lang) + (hash ? "#" + hash : "");
  const loc = lang === "zh" ? "zh-Hant" : "en-GB";
  const fmt = (iso, opt) => { try { return new Intl.DateTimeFormat(loc, Object.assign({ timeZone: "UTC" }, opt)).format(new Date(iso + "T12:00:00Z")); } catch (e) { return iso; } };
  const img = (src, opts) => o.img(src, Object.assign({ alt: "" }, opts || {}));
  const HX = MULTI ? "h2" : "h3";
  function workLine(s) {
    s = t(s); const m = s.split(/\s+[—–]\s+/);
    return m.length > 1 ? '<span class="composer">' + esc(m[0]) + '</span> <span class="work">' + esc(m.slice(1).join(" — ")) + "</span>"
                        : '<span class="work">' + esc(s) + "</span>";
  }

  /* ---------- data ---------- */
  const today = o.today; // "YYYY-MM-DD" at build time; the browser re-checks
  const allEv = (S.events || []).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const upcoming = allEv.filter(e => e.date >= today);
  const mgmt = (Array.isArray(CO.management) ? CO.management : (CO.management ? [CO.management] : [])).filter(m => m && (m.company || m.name));
  const media = PE.media || [];
  const videos = media.filter(m => !/soundcloud/.test(m.url || ""));
  const audios = media.filter(m => /soundcloud/.test(m.url || ""));

  function inquiryHref(kind) {
    if (CO.formEndpoint) return MULTI ? href("contact") : "#contact";
    const subject = encodeURIComponent(L(kind) + " — " + t(P.name));
    const to = (kind === "bookingInquiry" && mgmt[0] && mgmt[0].email) ? mgmt[0].email : CO.email;
    return to ? "mailto:" + esc(to) + "?subject=" + subject : (MULTI ? href("contact") : "#contact");
  }

  function mediaEmbed(m) {
    const url = m.url || "";
    if (!url) return '<div class="embed embed-video embed-empty"><span>' + esc(L("emptyMedia")) + "</span></div>";
    const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/);
    // light YouTube embed: thumbnail + play; the real player loads only when tapped (site/client.js).
    // Without JavaScript the thumbnail is a plain link to the video on YouTube.
    if (yt) return '<a class="embed embed-video yt-lite" href="https://www.youtube.com/watch?v=' + esc(yt[1]) + '" data-yt="' + esc(yt[1]) + '"' + ext("https:") +
      ' data-title="' + T(m.title) + '"><img src="' + (o.ytThumb && o.ytThumb(yt[1]) ? u(o.ytThumb(yt[1])) : "https://i.ytimg.com/vi/" + esc(yt[1]) + "/hqdefault.jpg") +
      '" alt="" loading="lazy" decoding="async" width="960" height="540">' +
      '<span class="yt-play"><span class="sr-only">' + esc(L("playVideo")) + ": " + T(m.title) + "</span></span></a>";
    const vm = url.match(/vimeo\.com\/(\d+)/);
    if (vm) return '<div class="embed embed-video"><iframe loading="lazy" src="https://player.vimeo.com/video/' + esc(vm[1]) +
      '?dnt=1" title="' + T(m.title) + '" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    if (/soundcloud\.com/.test(url)) return '<div class="embed embed-audio"><iframe loading="lazy" scrolling="no" src="https://w.soundcloud.com/player/?url=' +
      encodeURIComponent(url) + '&amp;color=%23111111&amp;auto_play=false&amp;visual=false&amp;show_comments=false" title="' + T(m.title) + '"></iframe></div>';
    return '<a class="media-link" href="' + u(url) + '"' + ext(url) + ">" + T(m.title) + " ↗</a>";
  }

  /* ---------- shared blocks ---------- */
  function eventRow(e, compact) {
    const venue = t(e.venue) || t(e.place), city = t(e.city);
    const works = !compact && has(e.works) ? '<ul class="ev-works">' + list(e.works, w => "<li>" + workLine(w) + "</li>") + "</ul>" : "";
    return '<li class="event" data-date="' + esc(e.date) + '"><time datetime="' + esc(e.date) + (e.time ? "T" + esc(e.time) : "") + '">' +
      '<span class="ev-day">' + esc(fmt(e.date, { day: "numeric" })) + "</span>" +
      '<span class="ev-month">' + esc(fmt(e.date, { month: "short", year: "numeric" })) + (e.time ? " · " + esc(e.time) : "") + "</span></time>" +
      '<div class="ev-main">' + (e.title ? "<strong>" + T(e.title) + "</strong>" : "") +
        (e.with ? '<span class="ev-with">' + T(e.with) + "</span>" : (e.program ? '<span class="ev-with">' + T(e.program) + "</span>" : "")) + works + "</div>" +
      '<div class="ev-place">' + (city ? '<span class="ev-city">' + esc(city) + "</span>" : "") + esc(venue) + "</div>" +
      (e.link ? '<a class="ev-link" href="' + u(e.link) + '"' + ext(e.link) + ">" + esc(L("tickets")) + " ↗</a>" : '<span class="ev-link-empty"></span>') + "</li>";
  }

  function programCards() {
    return list(PE.programs, p => {
      const works = has(p.works) ? '<ul class="works-list">' + list(p.works, w => "<li>" + workLine(w) + "</li>") + "</ul>" : "";
      return '<article class="program"><div class="program-head"><div class="program-meta">' +
        (p.duration ? "<span>" + T(p.duration) + "</span>" : "") + (p.forces ? "<span>" + T(p.forces) + "</span>" : "") +
        "</div><h3>" + T(p.title) + "</h3>" + (p.description ? "<p>" + T(p.description) + "</p>" : "") + "</div>" + works + "</article>";
    });
  }

  // videos/audio; items with a `group` (e.g. "Solo Project 2026") are shown in labelled sets, in order of first appearance
  const mediaSet = items => '<div class="grid media">' + list(items, (m, i) =>
    '<figure class="' + (i === 0 && items.length % 2 === 1 ? "media-featured" : "") + '">' + mediaEmbed(m) + "<figcaption>" + T(m.title) + "</figcaption></figure>") + "</div>";
  // "Composer — Work" titles are split so the index reads like a programme: composer small, work in the display face
  const splitTitle = m => { const x = t(m.title), i = x.indexOf(" — "); return i > 0 ? [x.slice(0, i), x.slice(i + 3)] : ["", x]; };
  const groupsOf = items => { const order = [], by = {};
    items.forEach(m => { const g = t(m.group) || ""; if (!by[g]) { by[g] = []; order.push(g); } by[g].push(m); });
    return order.map(g => [g, by[g]]); };
  // compact index: every set folded into a list of titles; a piece opens to its player only when asked.
  // Used automatically when there are more than 8 items in sets (performance.videoLayout: "grid" | "index" overrides)
  const mediaIndex = (items, hx, openFirst) => groupsOf(items).map(([g, ms], gi) =>
    '<details class="mi-group"' + (openFirst && gi === 0 ? " open" : "") + "><summary><" + (hx || "h3") + ' class="mi-title">' + esc(g || L("video")) + "</" + (hx || "h3") + ">" +
    '<span class="mi-count">' + ms.length + " " + esc(L("pieces")) + "</span></summary><ol class=\"mi-list\">" + list(ms, m => {
      const [c, w] = splitTitle(m);
      return '<li><details class="mi-item"><summary>' + (c ? '<span class="mi-composer">' + esc(c) + "</span>" : "") + '<span class="mi-work">' + esc(w) + "</span></summary>" +
        '<div class="mi-player">' + mediaEmbed(m) + "</div></details></li>";
    }) + "</ol></details>").join("");
  const videoLayout = items => { const v = (S.performance || {}).videoLayout; return v === "grid" || v === "index" ? v : (items.some(m => m.group) && items.length > 8 ? "index" : "grid"); };
  const featuredMedia = items => items.find(m => m.featured) || items[0];
  const mediaGrid = (items, hx) => {
    if (videoLayout(items) === "index") return mediaIndex(items, hx, true);
    if (!items.some(m => m.group)) return mediaSet(items);
    const order = [], by = {};
    items.forEach(m => { const g = t(m.group) || ""; if (!by[g]) { by[g] = []; order.push(g); } by[g].push(m); });
    return order.map(g => '<div class="media-group">' + (g ? "<" + (hx || "h3") + ' class="media-group-title">' + esc(g) + "</" + (hx || "h3") + ">" : "") + mediaSet(by[g]) + "</div>").join("");
  };

  const recordGrid = items => '<ul class="records">' + list(items, r => {
    const inner = (r.cover ? img(r.cover, { alt: t(r.title), sizes: "(max-width: 900px) 50vw, 25vw", cls: "record-cover" }) : '<div class="record-blank"></div>') +
      "<strong>" + T(r.title) + "</strong><span>" + T(r.detail) + "</span>";
    return '<li class="record">' + (r.url ? '<a href="' + u(r.url) + '"' + ext(r.url) + ">" + inner + "</a>" : inner) + "</li>";
  }) + "</ul>";

  const repGroups = () => list(S.repertoire, g => '<div class="rep-group"><h3 class="block-title">' + T(g.heading) + "</h3><ul>" +
    list(g.items, i => "<li>" + workLine(i) + "</li>") + "</ul></div>");

  const quoteList = (items, big) => '<div class="press-quotes' + (big ? " big" : "") + '">' + list(items, q =>
    "<blockquote><p>" + T(q.quote) + "</p><cite>" + T(q.source) + (q.date ? " · " + T(q.date) : "") + "</cite></blockquote>") + "</div>";

  function teachingBody() {
    const offers = list(TE.offers, o2 => {
      const row = (k, v) => v ? "<div><dt>" + esc(L(k)) + "</dt><dd>" + T(v) + "</dd></div>" : "";
      return '<article class="card offer"><' + HX + ' class="offer-title">' + T(o2.name) + "</" + HX + "><dl>" +
        row("who", o2.who) + row("format", o2.format) + row("length", o2.length) + row("price", o2.price) + "</dl></article>";
    });
    const approach = has(TE.approach) ? '<div class="block"><' + HX + ' class="block-title">' + esc(L("approach")) + "</" + HX + '><ul class="ticks">' +
      list(TE.approach, a => "<li>" + T(a) + "</li>") + "</ul></div>" : "";
    const faq = has(TE.faq) ? '<div class="block"><' + HX + ' class="block-title">' + esc(L("faq")) + "</" + HX + ">" +
      list(TE.faq, f => "<details><summary>" + T(f.q) + "</summary><p>" + T(f.a) + "</p></details>") + "</div>" : "";
    const cta = '<div class="cta-row">' + (TE.trialNote ? "<p>" + T(TE.trialNote) + "</p>" : "") +
      '<a class="btn btn-primary" href="' + inquiryHref("lessonInquiry") + '">' + esc(L("trial")) + "</a></div>";
    return (TE.intro ? '<p class="lead">' + T(TE.intro) + "</p>" : "") +
      (offers ? '<div class="grid offers">' + offers + "</div>" : "") + cta +
      ((approach || faq) ? '<div class="two-col">' + approach + faq + "</div>" : "");
  }

  function contactBody() {
    const social = has(CO.social) ? '<ul class="social">' + list(CO.social, s => '<li><a href="' + u(s.url) + '"' + ext(s.url) + ">" + T(s.label) + " ↗</a></li>") + "</ul>" : "";
    const mg = list(mgmt, m => '<div class="contact-col"><' + HX + ' class="block-title">' + esc(L("management")) + (m.region ? " · " + T(m.region) : "") + "</" + HX + ">" +
      (m.company ? '<p class="contact-strong">' + T(m.company) + "</p>" : "") + (m.name ? "<p>" + T(m.name) + "</p>" : "") +
      (m.email ? '<p><a href="mailto:' + esc(m.email) + '">' + esc(m.email) + "</a></p>" : "") +
      (m.phone ? '<p><a href="tel:' + esc(String(m.phone).replace(/\s/g, "")) + '">' + esc(m.phone) + "</a></p>" : "") + "</div>");
    const press = CO.pressEmail ? '<div class="contact-col"><' + HX + ' class="block-title">' + esc(L("pressContact")) + "</" + HX + '><p><a href="mailto:' + esc(CO.pressEmail) + '">' + esc(CO.pressEmail) + "</a></p></div>" : "";
    const form = CO.formEndpoint ? '<div class="contact-col contact-form"><form class="form" action="' + u(CO.formEndpoint) + '" method="POST">' +
      "<label>" + esc(L("kind")) + '<select name="type">' + list([has(TE.offers) ? "kindLesson" : "", (has(PE.programs) || has(PE.media)) ? "kindBooking" : "", "kindOther"].filter(Boolean), k => "<option>" + esc(L(k)) + "</option>") + "</select></label>" +
      "<label>" + esc(L("name")) + '<input name="name" required autocomplete="name"></label>' +
      "<label>" + esc(L("email")) + '<input type="email" name="email" required autocomplete="email"></label>' +
      '<label class="full">' + esc(L("message")) + '<textarea name="message" rows="5" required></textarea></label>' +
      // spam trap (Formspree reads _gotcha, FormSubmit reads _honey); FormSubmit also takes a subject and a table layout
      (/formsubmit\.co/.test(CO.formEndpoint)
        ? '<input type="text" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">' +
          '<input type="hidden" name="_subject" value="' + esc("Website message for " + t(P.name)) + '"><input type="hidden" name="_template" value="table">'
        : '<input type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp">') +
      '<button class="btn btn-primary" type="submit">' + esc(L("send")) + "</button></form></div>" : "";
    const doors = (!CO.formEndpoint && !MULTI) ? '<div class="doors">' +
      (has(TE.offers) ? '<a class="btn btn-primary" href="' + inquiryHref("lessonInquiry") + '">' + esc(L("lessonInquiry")) + "</a>" : "") +
      ((has(PE.programs) || has(PE.media)) ? '<a class="btn btn-ghost" href="' + inquiryHref("bookingInquiry") + '">' + esc(L("bookingInquiry")) + "</a>" : "") + "</div>" : "";
    const general = '<div class="contact-col">' + (MULTI ? '<h2 class="block-title">' + esc(L("general")) + "</h2>" : "") +
      (CO.email ? '<p class="contact-email"><a href="mailto:' + esc(CO.email) + '">' + esc(CO.email) + "</a></p>" : "") +
      (CO.phone ? '<p><a href="tel:' + esc(String(CO.phone).replace(/\s/g, "")) + '">' + esc(CO.phone) + "</a></p>" : "") +
      (CO.responseTime ? '<p class="muted">' + T(CO.responseTime) + "</p>" : "") + social + doors + "</div>";
    return '<div class="contact-grid">' + mg + general + press + form + "</div>";
  }

  function heroImage(priority) {
    const kind = HERO_KIND[theme] || "hero";
    if (kind === "portrait" && P.portrait) return img(P.portrait, { alt: t(P.portraitAlt || P.name), cls: "hero-portrait", sizes: "(max-width: 860px) 300px, 40vw", priority });
    const src = P.heroImage || P.portrait;
    return src ? img(src, { alt: t(P.heroAlt || P.name), cls: "hero-img", sizes: "100vw", priority, style: "object-position:" + (P.heroFocus || "center 30%") }) : "";
  }

  /* home-page intro: about.intro if given, else the first two sentences of the short bio (the full bio lives on Biography) */
  const homeIntro = () => {
    if (has(AB.intro)) return t(AB.intro);
    const b = t(AB.bio).replace(/\s+/g, " ").trim(), parts = b.match(/[^.!?]+[.!?]+(\s|$)/g) || [b];
    return parts.slice(0, 2).join("").trim();
  };

  /* identity helpers (shared by every theme) */
  const projects = (S.projects || []).filter(p => p && t(p.title) && !(p.until && String(p.until) < today.slice(0, String(p.until).length)));
  const statementHtml = cls => has(P.statement) ? '<p class="' + (cls || "statement") + '">' + T(P.statement) + "</p>" : "";
  // the name as text, or as the musician's own wordmark image (handwritten / drawn), with the name as alt text
  // onDark: the name sits on a dark photo/background. Uses wordmarkLight if given, else the dark mark is inverted by CSS (.wordmark-invert)
  const nameMark = (cls, onDark) => {
    if (!P.wordmark) return T(P.name);
    const light = onDark && P.wordmarkLight, c = (cls || "wordmark") + (onDark && !light ? " wordmark-invert" : "");
    return '<img class="' + c + '" src="' + u(light || P.wordmark) + '" alt="' + T(P.name) + '">';
  };
  // more than 4 projects: the featured ones (featured: true, else the first 3) stay open; the rest fold into a compact archive
  const projectList = (hx) => {
    if (!has(projects)) return "";
    if (projects.length <= 4) return projectRows(projects, hx);
    const f = projects.some(p => p.featured) ? projects.filter(p => p.featured) : projects.slice(0, 3), rest = projects.filter(p => f.indexOf(p) < 0);
    return projectRows(f, hx) + '<details class="pr-archive"><summary>' + esc(L("moreProjects")) + ' <span class="mi-count">' + rest.length + "</span></summary>" +
      '<ul class="pr-compact">' + list(rest, p => '<li><span class="pr-dates">' + T(p.dates) + '</span><span class="pr-ct">' +
        (p.link ? '<a href="' + u(p.link) + '"' + ext(p.link) + ">" + T(p.title) + "</a>" : T(p.title)) + "</span>" +
        (p.with ? '<span class="pr-with">' + T(p.with) + "</span>" : "") + "</li>") + "</ul></details>";
  };
  const projectRows = (ps, hx) => '<ul class="projects">' + list(ps, p => {
    hx = hx || "h3";
    const inner = '<span class="pr-dates">' + T(p.dates) + "</span><" + hx + ' class="pr-title">' + T(p.title) + "</" + hx + ">" +
      (p.with ? '<span class="pr-with">' + T(p.with) + "</span>" : "") + (p.description ? '<p class="pr-desc">' + T(p.description) + "</p>" : "") +
      (p.link ? '<a class="pr-link" href="' + u(p.link) + '"' + ext(p.link) + ">" + esc(L("details")) + " ↗</a>" : "");
    return '<li class="project">' + inner + "</li>";
  }) + "</ul>";

  function langSwitchHtml() {
    return (o.langs.length > 1) ? o.langs.filter(l => l !== lang).map(l =>
      '<a class="lang" href="' + o.pageHref(page === "notfound" ? "home" : page, l) + '" hreflang="' + (l === "zh" ? "zh-Hant" : l) + '" lang="' + (l === "zh" ? "zh-Hant" : l) + '">' +
      esc(LABELS[l] ? LABELS[l].langName : l) + "</a>").join("") : "";
  }
  const listen = (Array.isArray(PE.listen) ? PE.listen : (PE.listen ? [PE.listen] : [])).filter(x => x && x.file);

  /* ================= PLUG-IN LAYOUT (site/layouts/<theme>.js) ================= */
  if (LAYOUT) {
    const H = { S, o, theme, lang, langs: o.langs, page, today, year: o.year, LABELS, L, t, esc, T, has, u, ext, list, paras, href, fmt, img, workLine,
      mediaEmbed, eventRow, programCards, mediaGrid, recordGrid, repGroups, quoteList, teachingBody, contactBody, inquiryHref, heroImage,
      langSwitchHtml, statementHtml, nameMark, projectList, projects, homeIntro, mediaIndex, featuredMedia, splitTitle, P, TE, PE, AB, CO, PR, allEv, upcoming, mgmt, media, videos, audios, listen,
      skip: L("skip"), metaTitle: t((S.meta || {}).title) || (t(P.name) + " — " + t(P.title)) };
    const r = LAYOUT.render(S, o, H);
    if (!r.skip) r.skip = L("skip");
    if (!r.description) r.description = page === "biography" ? t(AB.bio).replace(/\s+/g, " ").slice(0, 155) : t((S.meta || {}).description);
    return r;
  }

  /* ================= MULTI-PAGE (artist) ================= */
  const PAGES = {
    home: true,
    biography: has(AB.bio) || has(AB.bioLong),
    recordings: has(S.recordings) || has(PE.media),
    teaching: has(TE.offers) || has(TE.intro),
    contact: true
  };
  const NAV = ["biography", "recordings", "teaching", "contact"];
  const pageHead = key => '<header class="page-head"><h1>' + esc(L(key)) + "</h1></header>";
  const more = (pg, label) => '<a class="more" href="' + href(pg) + '">' + esc(L(label)) + " →</a>";

  const RENDER = {
    home() {
      const nexts = upcoming.slice(0, 3).map((e, i) => '<a class="hero-next" data-date="' + esc(e.date) + '"' + (i ? " hidden" : "") +
        ' href="' + (e.link ? u(e.link) + '"' + ext(e.link) : href("contact") + '"') + ">" +
        '<span class="hero-next-label">' + esc(L("next")) + "</span>" +
        '<span class="hero-next-date">' + esc(fmt(e.date, { day: "numeric", month: "long", year: "numeric" })) + "</span>" +
        '<span class="hero-next-title">' + T(e.title) + '</span><span class="hero-next-place">' + T(e.venue || e.place) + (e.city ? ", " + T(e.city) : "") + "</span></a>").join("");
      const hero = '<section class="hero" id="top"><div class="hero-media">' + heroImage(true) + "</div>" +
        '<div class="hero-text"><h1>' + nameMark("wordmark", true) + '</h1><p class="hero-title">' + T(P.title) + "</p></div>" +
        (nexts ? '<div class="hero-nexts">' + nexts + "</div>" : "") +
        (P.heroCredit ? '<span class="hero-credit">' + esc(L("photoCredit")) + " © " + T(P.heroCredit) + "</span>" : "") + "</section>";
      const rec = (S.recordings || [])[0], q = (PR.quotes || [])[0];
      const bio = (AB.intro || AB.bio) ? '<section class="home-block home-bio"><div class="lead">' + paras(homeIntro()) + "</div>" + (PAGES.biography ? more("biography", "readBio") : "") + "</section>" : "";
      const fv = !rec && has(videos) ? featuredMedia(videos) : null;
      const watch = fv ? '<section class="home-block home-watch"><h2 class="block-title">' + esc(L("watch")) + "</h2>" +
        '<figure class="media-featured">' + mediaEmbed(fv) + "<figcaption>" + T(fv.title) + "</figcaption></figure>" +
        (PAGES.recordings ? more("recordings", "allVideos") : "") + "</section>" : "";
      const pair = (rec || q) ? '<section class="home-block home-pair">' +
        (rec ? '<div class="home-release"><h2 class="block-title">' + esc(L("latest")) + "</h2>" + recordGrid([rec]) + more("recordings", "allRecordings") + "</div>" : "") +
        (q ? '<div class="home-quote">' + quoteList([q], true) + "</div>" : "") + "</section>" : "";
      const stmt = has(P.statement) ? '<section class="home-block home-statement">' + statementHtml("statement") + "</section>" : "";
      const proj = has(projects) ? '<section class="home-block home-projects"><h2 class="block-title">' + esc(L("projects")) + "</h2>" + projectList("h3") + "</section>" : "";
      return hero + stmt + bio + watch + proj + pair;
    },
    biography() {
      const hasLong = has(AB.bioLong), both = has(AB.bio) && hasLong;
      const tabs = both ? '<div class="bio-tabs" role="tablist" aria-label="' + esc(L("biography")) + '">' +
        '<button type="button" role="tab" id="tab-long" aria-controls="bio-long" aria-selected="true" data-bio="long">' + esc(L("long")) + "</button>" +
        '<button type="button" role="tab" id="tab-short" aria-controls="bio-short" aria-selected="false" tabindex="-1" data-bio="short">' + esc(L("short")) + "</button></div>" : "";
      const photo = AB.photo ? '<figure class="about-photo">' + img(AB.photo, { alt: t(AB.photoAlt || P.name), sizes: "(max-width: 900px) 90vw, 40vw" }) +
        (AB.photoCredit ? "<figcaption>© " + T(AB.photoCredit) + "</figcaption>" : "") + "</figure>" : "";
      const dl = (AB.downloads || []).slice(); if (AB.resume) dl.push({ label: L("resume"), file: AB.resume });
      const upd = AB.bioUpdated ? fmt(AB.bioUpdated.length === 7 ? AB.bioUpdated + "-01" : AB.bioUpdated, { month: "long", year: "numeric" }) : "";
      return pageHead("biography") + '<div class="about-grid">' + photo + '<div class="about-text">' + tabs +
        (hasLong ? '<div class="bio" id="bio-long" role="tabpanel" aria-labelledby="tab-long" data-variant="long">' + paras(AB.bioLong) + "</div>" : "") +
        (has(AB.bio) ? '<div class="bio" id="bio-short"' + (both ? ' role="tabpanel" aria-labelledby="tab-short"' : "") + ' data-variant="short"' + (hasLong ? " hidden" : "") + ">" + paras(AB.bio) + "</div>" : "") +
        '<div class="bio-meta"><button class="copy-bio" type="button" data-label="' + esc(L("copy")) + '" data-done="' + esc(L("copied")) + '">' + esc(L("copy")) + "</button>" +
        (upd ? "<span>" + esc(L("updated")) + " " + esc(upd) + "</span>" : "") + '<span class="sr-only" role="status" aria-live="polite"></span></div>' +
        '<p class="bio-note">' + esc(L("bioNote")) + "</p>" +
        (has(dl) ? '<div class="downloads"><h2 class="block-title">' + esc(L("downloads")) + "</h2><ul>" + list(dl, d => '<li><a href="' + u(d.file) + '" download>' + T(d.label) + " ↓</a></li>") + "</ul></div>" : "") +
        "</div></div>" +
        (has(PR.quotes) ? '<section class="block"><h2 class="block-title">' + esc(L("reviews")) + "</h2>" + quoteList(PR.quotes) + "</section>" : "") +
        (has(PR.photos) ? '<section class="block"><h2 class="block-title">' + esc(L("photos")) + '</h2><ul class="press-photos">' + list(PR.photos, ph =>
          "<li>" + img(ph.src, { alt: t(ph.alt || P.name), sizes: "(max-width: 900px) 45vw, 30vw" }) + '<div class="pp-meta"><span>' + (ph.credit ? "© " + T(ph.credit) : "") +
          '</span><a href="' + u(ph.hires || ph.src) + '" download>' + esc(L("hires")) + " ↓</a></div></li>") + "</ul>" +
          (PR.kit ? '<div class="downloads"><ul><li><a href="' + u(PR.kit) + '" download>' + esc(L("kit")) + " ↓</a></li></ul></div>" : "") + "</section>" : "");
    },
    recordings() {
      return pageHead("recordings") +
        (has(videos) ? '<section class="block"><h2 class="block-title">' + esc(L("video")) + "</h2>" +
          (videoLayout(videos) === "index" ? '<figure class="media-featured mi-lead">' + mediaEmbed(featuredMedia(videos)) + "<figcaption>" + T(featuredMedia(videos).title) + "</figcaption></figure>" + mediaIndex(videos) : mediaGrid(videos)) + "</section>" : "") +
        (has(audios) ? '<section class="block"><h2 class="block-title">' + esc(L("audio")) + "</h2>" + mediaGrid(audios) + "</section>" : "") +
        (has(S.recordings) ? '<section class="block"><h2 class="block-title">' + esc(L("discography")) + "</h2>" + recordGrid(S.recordings) + "</section>" : "");
    },
    teaching() {
      return pageHead("teaching") + '<div class="page-body">' + teachingBody() + "</div>" +
        (has(S.testimonials) ? '<section class="block"><h2 class="block-title">' + esc(L("studentWords")) + "</h2>" +
          quoteList(S.testimonials.map(x => ({ quote: x.quote, source: x.who }))) + "</section>" : "");
    },
    contact() { return pageHead("contact") + contactBody(); },
    notfound() {
      return '<header class="page-head"><h1>404</h1></header><div class="page-body"><p class="lead">' + esc(L("notFound")) +
        '</p><div class="cta-row"><a class="btn btn-ghost" href="' + href("home") + '">' + esc(L("goHome")) + "</a></div></div>";
    }
  };

  /* ================= ONE-PAGE (studio / stage / recital) ================= */
  const wrap = (id, title, inner) => '<section class="section section-' + id + '" id="' + id + '" aria-labelledby="h-' + id + '"><div class="section-head">' +
    '<h2 id="h-' + id + '">' + esc(title) + '</h2></div><div class="section-body">' + inner + "</div></section>";
  const ONE = {
    teaching: { show: has(TE.offers) || has(TE.intro), html: () => wrap("teaching", L("teaching"), teachingBody()) },
    performance: { show: has(PE.programs) || has(PE.media) || has(PE.intro), html: () => {
      const venues = has(PE.venues) ? '<div class="block"><h3 class="block-title">' + esc(L("venues")) + '</h3><ul class="venues">' + list(PE.venues, v => "<li>" + T(v) + "</li>") + "</ul></div>" : "";
      return wrap("performance", L("performance"),
        (PE.intro ? '<p class="lead">' + T(PE.intro) + "</p>" : "") +
        (has(PE.programs) ? '<div class="block"><h3 class="block-title">' + esc(L("programs")) + '</h3><div class="grid programs">' + programCards() + "</div></div>" : "") +
        (has(PE.media) ? '<div class="block"><h3 class="block-title">' + esc(L("listen")) + "</h3>" + mediaGrid(PE.media) + "</div>" : "") + venues +
        '<div class="cta-row"><a class="btn btn-primary" href="' + inquiryHref("bookingInquiry") + '">' + esc(L("request")) + "</a>" +
        (PE.riderLink ? '<a class="btn btn-ghost" href="' + u(PE.riderLink) + '"' + ext(PE.riderLink) + ">" + esc(L("rider")) + "</a>" : "") + "</div>"); } },
    projects: { show: has(projects), html: () => wrap("projects", L("projects"), projectList("h3")) },
    events: { show: has(upcoming), html: () => wrap("events", L("events"), '<ul class="events">' + list(upcoming, e => eventRow(e, true)) + "</ul>") },
    repertoire: { show: has(S.repertoire), html: () => wrap("repertoire", L("repertoire"), '<div class="rep-cols">' + repGroups() + "</div>") },
    recordings: { show: has(S.recordings), html: () => wrap("recordings", L("recordings"), recordGrid(S.recordings)) },
    about: { show: has(AB.bio) || has(AB.credentials), html: () => {
      const creds = list(AB.credentials, c => '<div class="cred"><h3 class="block-title">' + T(c.heading) + "</h3><ul>" + list(c.items, i => "<li>" + T(i) + "</li>") + "</ul></div>");
      return wrap("about", L("about"), (AB.bio ? '<div class="lead bio">' + paras(AB.bio) + "</div>" : "") +
        (creds ? '<div class="grid creds">' + creds + "</div>" : "") +
        (AB.resume ? '<div class="cta-row"><a class="btn btn-ghost" href="' + u(AB.resume) + '" download>' + esc(L("resume")) + " ↓</a></div>" : "")); } },
    press: { show: has(PR.quotes), html: () => wrap("press", L("press"), quoteList(PR.quotes)) },
    contact: { show: true, html: () => wrap("contact", L("contact"), contactBody()) }
  };
  const ONE_ORDER = ["teaching", "performance", "projects", "events", "repertoire", "recordings", "about", "press", "contact"];

  function onePageHero() {
    return '<section class="hero" id="top"><div class="hero-media">' + heroImage(true) + "</div>" +
      '<div class="hero-text">' + (P.location ? '<p class="eyebrow">' + T(P.location) + "</p>" : "") +
      "<h1>" + nameMark("wordmark", theme === "stage") + '</h1><p class="hero-title">' + T(P.title) + "</p>" +
      statementHtml("statement hero-statement") +
      (P.tagline ? '<p class="hero-tagline">' + T(P.tagline) + "</p>" : "") + '<div class="doors">' +
      (ONE.teaching.show ? '<a class="btn btn-primary" href="#teaching">' + esc(L("learn")) + "</a>" : "") +
      (ONE.performance.show ? '<a class="btn btn-ghost" href="#performance">' + esc(L("book")) + "</a>" : "") + "</div></div></section>";
  }
  const testimonials = () => has(S.testimonials) ? '<section class="quotes" aria-label="' + esc(L("studentWords")) + '">' + list(S.testimonials, q =>
    "<blockquote><p>“" + T(q.quote) + "”</p><cite>— " + T(q.who) + "</cite></blockquote>") + "</section>" : "";

  /* ================= assemble ================= */
  const langSwitch = langSwitchHtml();
  const topbar = nav => '<a class="brand" href="' + (MULTI ? href("home") : "#top") + '">' + T(P.name) + "</a>" +
    '<nav class="nav" id="site-nav" aria-label="' + esc(L("mainNav")) + '">' + nav + "</nav>" + langSwitch +
    '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-open="' + esc(L("close")) + '" data-closed="' + esc(L("menu")) + '">' + esc(L("menu")) + "</button>";

  let bar, main, footer, title;
  const metaTitle = t((S.meta || {}).title) || (t(P.name) + " — " + t(P.title));
  if (MULTI) {
    const shown = NAV.filter(k => PAGES[k]);
    bar = topbar(list(shown, k => '<a href="' + href(k) + '"' + (k === page ? ' aria-current="page"' : "") + ">" + esc(L(k)) + "</a>"));
    main = RENDER[page]();
    title = page === "home" ? metaTitle : (page === "notfound" ? "404 — " + t(P.name) : L(page) + " — " + t(P.name));
    footer = '<div class="footer-name">' + T(P.name) + '</div><nav class="footer-nav" aria-label="' + esc(L("footerNav")) + '">' +
      list(shown, k => '<a href="' + href(k) + '">' + esc(L(k)) + "</a>") + "</nav>" +
      (has(CO.social) ? '<div class="footer-social">' + list(CO.social, s => '<a href="' + u(s.url) + '"' + ext(s.url) + ">" + T(s.label) + "</a>") + "</div>" : "") +
      '<div class="footer-copy">© ' + o.year + " " + T(P.name) + "</div>";
  } else {
    const shown = ((S.order && S.order.length) ? S.order : ONE_ORDER).filter(k => ONE[k] && ONE[k].show);
    bar = topbar(list(shown, k => '<a href="#' + k + '">' + esc(L(k)) + "</a>"));
    if (page === "notfound") { main = RENDER.notfound(); }
    else { let done = false; main = onePageHero(); shown.forEach(k => { main += ONE[k].html(); if ((k === "performance" || k === "teaching") && !done) { main += testimonials(); done = true; } }); }
    title = page === "notfound" ? "404 — " + t(P.name) : metaTitle;
    footer = "<span>© " + o.year + " " + T(P.name) + '</span><a href="#top" aria-label="' + esc(L("backTop")) + '">↑</a>';
  }

  const desc = page === "biography" ? (t(AB.bio).replace(/\s+/g, " ").slice(0, 155)) : t((S.meta || {}).description);
  return { title, description: desc, topbar: bar, main, footer, skip: L("skip"), pages: MULTI ? PAGES_MULTI.filter(p => PAGES[p]) : ["home"] };
}

module.exports = { render, loadLayout, LABELS, MULTI_THEMES, HERO_KIND };
