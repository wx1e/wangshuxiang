/* STARTER LAYOUT — the base for a new theme.  Create one with:  npm run new-theme -- <name>
   It is deliberately plain: correct structure, every page, every shared behaviour wired up.
   Design happens in site/themes/<name>.css and by reshaping the markup below.

   render(S, o, H) returns { title, description?, topbar, main, footer, pages }.
   H holds the shared helpers and data. See the plug-in section of site/render.js for the full list.
   Rules worth keeping: escape all content with H.T / H.esc, local files through H.u(),
   links through H.href(page), images through H.img(src, { alt, sizes, cls, priority }),
   section names through L() (so the musician's own `labels` work), and colours only through the shared
   CSS variables (--bg, --ink, --muted, --line, --accent…) so `palette: "photo"` can recolour the theme. */
"use strict";

module.exports = {
  // Fonts (self-hosted, from installed @fontsource packages) and [background, ink] for icons.
  fonts: [["@fontsource/eb-garamond", ["400.css", "400-italic.css"]], ["@fontsource/inter", ["400.css", "500.css"]]],
  colors: ["#f6f5f1", "#141414"],

  render(S, o, H) {
    const { T, esc, L, has, href, list, paras, P, AB, PR, TE, upcoming, listen, videos, audios, page } = H;

    /* which pages exist: a page without content is left out of the site and the menu */
    const PAGES = {
      home: true,
      biography: has(AB.bio) || has(AB.bioLong),
      recordings: has(S.recordings) || has(listen) || has(H.media),
      teaching: has(TE.offers) || has(TE.intro),
      contact: true
    };
    const NAV = ["biography", "recordings", "teaching", "contact"].filter(k => PAGES[k]);

    const topbar = '<a class="brand" href="' + href("home") + '">' + T(P.name) + "</a>" +
      '<nav class="nav" id="site-nav" aria-label="' + esc(L("mainNav")) + '">' +
      list(NAV, k => '<a href="' + href(k) + '"' + (k === page ? ' aria-current="page"' : "") + ">" + esc(L(k)) + "</a>") + "</nav>" +
      H.langSwitchHtml() +
      '<button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav" data-open="' + esc(L("close")) + '" data-closed="' + esc(L("menu")) + '">' + esc(L("menu")) + "</button>";

    const head = k => '<header class="page-head"><h1>' + esc(L(k)) + "</h1></header>";
    const section = (label, inner) => inner ? '<section class="block"><h2 class="block-title">' + esc(label) + "</h2>" + inner + "</section>" : "";

    /* a native player per self-hosted track (works without JavaScript; style it or replace it) */
    const players = list(listen, x => '<figure class="listen"><figcaption>' + T(x.title) + (x.duration ? " · " + T(x.duration) : "") + "</figcaption>" +
      '<audio controls preload="none" src="' + H.u(x.file) + '"></audio></figure>');

    const PAGE = {
      home: () => '<section class="hero" id="top"><div class="hero-media">' + H.heroImage(true) + "</div>" +
        // nameMark(cls, onDark): the typed name, or the musician's wordmark image (light version / inverted on dark)
        '<div class="hero-text"><h1>' + H.nameMark("wordmark", true) + '</h1><p class="hero-title">' + T(P.title) + "</p></div></section>" +
        (has(P.statement) ? '<section class="block">' + H.statementHtml() + "</section>" : "") +
        (AB.bio ? '<section class="block"><div class="lead">' + paras(AB.bio) + "</div></section>" : "") +
        section(L("projects"), H.projectList("h3")) +
        section(L("upcoming"), has(upcoming) ? '<ul class="events">' + list(upcoming.slice(0, 3), e => H.eventRow(e, true)) + "</ul>" : ""),

      biography: () => head("biography") +
        // keep these hooks: .bio-tabs / .bio[data-variant] / .copy-bio / .bio-meta [role=status] (handled by site/client.js)
        (has(AB.bio) && has(AB.bioLong) ? '<div class="bio-tabs" role="tablist" aria-label="' + esc(L("biography")) + '">' +
          '<button type="button" role="tab" id="tab-long" aria-controls="bio-long" aria-selected="true" data-bio="long">' + esc(L("long")) + "</button>" +
          '<button type="button" role="tab" id="tab-short" aria-controls="bio-short" aria-selected="false" tabindex="-1" data-bio="short">' + esc(L("short")) + "</button></div>" : "") +
        (has(AB.bioLong) ? '<div class="bio" id="bio-long" role="tabpanel" aria-labelledby="tab-long" data-variant="long">' + paras(AB.bioLong) + "</div>" : "") +
        (has(AB.bio) ? '<div class="bio" id="bio-short" data-variant="short"' + (has(AB.bioLong) ? ' role="tabpanel" aria-labelledby="tab-short" hidden' : "") + ">" + paras(AB.bio) + "</div>" : "") +
        '<div class="bio-meta"><button class="copy-bio" type="button" data-label="' + esc(L("copy")) + '" data-done="' + esc(L("copied")) + '">' + esc(L("copy")) + "</button>" +
        '<span class="sr-only" role="status" aria-live="polite"></span></div>' +
        section(L("reviews"), has(PR.quotes) ? H.quoteList(PR.quotes) : ""),

      recordings: () => head("recordings") +
        section(L("audio"), players + (has(audios) ? H.mediaGrid(audios) : "")) +
        section(L("video"), has(videos) ? H.mediaGrid(videos) : "") +
        section(L("discography"), has(S.recordings) ? H.recordGrid(S.recordings) : ""),

      teaching: () => head("teaching") + '<div class="page-body">' + H.teachingBody() + "</div>",
      contact: () => head("contact") + H.contactBody(),
      notfound: () => '<header class="page-head"><h1>404</h1></header><p class="lead">' + esc(L("notFound")) + '</p><p><a href="' + href("home") + '">' + esc(L("goHome")) + "</a></p>"
    };

    return {
      title: page === "home" ? H.metaTitle : (page === "notfound" ? "404" : L(page)) + " — " + H.t(P.name),
      topbar,
      main: PAGE[page](),
      footer: "<span>© " + H.year + " " + T(P.name) + "</span>",
      pages: Object.keys(PAGES).filter(k => PAGES[k])
    };
  }
};
