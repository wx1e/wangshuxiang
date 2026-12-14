#!/usr/bin/env node
/* Quality audit for every theme.  npm run audit                 → all themes
                                     npm run audit -- --theme score,lamina
                                     npm run audit -- --shots    → also save screenshots to .audit/shots/ (named theme-variant-page-device.png)
   For each theme it builds the site four ways (your content, a "few works" version, with Chinese
   switched on, and an "identity" version: statement, wordmark, renamed sections, palette from a colourful photo), then opens every page on desktop (1440 px) and phone (390 px) and checks:
     page errors · console errors · requests to outside sites · sideways scrolling · broken images ·
     accessibility (axe-core, WCAG 2 A/AA + best practice) · content present without JavaScript ·
     real title, description and share image in the raw HTML (what link previews see).
   Needs a Chromium for Playwright once:  npx playwright-core install chromium
   Exit code 1 if anything fails, so it can gate publishing. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), http = require("http");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, ".."), WORK = path.join(ROOT, ".audit");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > -1 ? (process.argv[i + 1] || d) : d; };
const SHOTS = process.argv.includes("--shots");
const BUILTIN = ["artist", "studio", "stage", "recital"];
const LAYOUTS = fs.readdirSync(path.join(__dirname, "layouts")).filter(f => /^[a-z-]+\.js$/.test(f) && !f.endsWith(".client.js")).map(f => f.slice(0, -3));
// --current: only the theme chosen in content.js (what the final run uses); default: every theme
const currentTheme = () => { const c = { window: {} }; require("vm").runInNewContext(fs.readFileSync(path.join(__dirname, "..", "content.js"), "utf8"), c); return c.window.SITE.theme; };
const THEMES = process.argv.includes("--current") ? [currentTheme()] : (arg("--theme", "") ? arg("--theme").split(",") : BUILTIN.concat(LAYOUTS));
const EMBED_HOSTS = /(^|\.)(youtube-nocookie\.com|youtube\.com|ytimg\.com|vimeo\.com|vimeocdn\.com|soundcloud\.com|sndcdn\.com|ggpht\.com|googlevideo\.com)$/;
const C = { red: s => "\x1b[31m" + s + "\x1b[0m", grn: s => "\x1b[32m" + s + "\x1b[0m", dim: s => "\x1b[2m" + s + "\x1b[0m", b: s => "\x1b[1m" + s + "\x1b[0m" };

let chromium, axeSrc;
try { chromium = require("playwright-core").chromium; axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); }
catch (e) { console.error(C.red('Run "npm install" first (audit tools missing).')); process.exit(1); }

/* ---------- content variants ---------- */
function loadSite() { const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "content.js"), "utf8"), ctx); return ctx.window.SITE; }
function variant(name) {
  const S = loadSite();
  if (name === "few") {   // the humble case: one recording, one listen track, nothing else to lean on
    S.recordings = (S.recordings || []).slice(0, 1);
    if (S.performance) { S.performance.listen = (S.performance.listen || []).slice(0, 1); S.performance.media = []; S.performance.programs = (S.performance.programs || []).slice(0, 1); }
    S.events = []; S.testimonials = [];
    if (S.press) { S.press.quotes = []; }
  }
  if (name === "zh") S.languages = ["en", "zh"];
  if (name === "identity") {   // statement, own wordmark, renamed sections and a colour palette taken from a colourful photo
    S.palette = "photo"; S.person.heroImage = "assets/_audit/hero-colour.jpg"; S.person.wordmark = "assets/_audit/wordmark.svg";
    S.person.statement = S.person.statement || "Where the work meets the room.";
    S.labels = { biography: "About", recordings: "Solo", projects: "Collaboration" };
  }
  const f = path.join(WORK, "content-" + name + ".js");
  fs.writeFileSync(f, "window.SITE = " + JSON.stringify(S, null, 2) + ";\n");
  return f;
}

/* ---------- tiny static server (byte ranges, like real hosts) ---------- */
function serve(dir) {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      let f = path.join(dir, decodeURIComponent(req.url.split("?")[0]));
      if (!f.startsWith(dir)) { rsp.writeHead(403); return rsp.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      if (!fs.existsSync(f)) { rsp.writeHead(404, { "Content-Type": "text/html" }); return fs.createReadStream(path.join(dir, "404.html")).pipe(rsp); }
      const size = fs.statSync(f).size, m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || "");
      const type = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".woff2": "font/woff2" }[path.extname(f)] || "application/octet-stream";
      if (m) { const s = m[1] ? +m[1] : size - +m[2], e = m[1] && m[2] ? +m[2] : size - 1;
        rsp.writeHead(206, { "Content-Type": type, "Content-Range": `bytes ${s}-${e}/${size}`, "Content-Length": e - s + 1, "Accept-Ranges": "bytes" });
        return fs.createReadStream(f, { start: s, end: e }).pipe(rsp); }
      rsp.writeHead(200, { "Content-Type": type, "Content-Length": size, "Accept-Ranges": "bytes" }); fs.createReadStream(f).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}
const pagesIn = dir => {
  const out = [];
  (function walk(d, pre) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) { if (f !== "assets") walk(p, pre + f + "/"); }
    else if (f.endsWith(".html") && f !== "404.html") out.push(pre + f); } })(dir, "");
  return out.sort();
};

/* ---------- checks ---------- */
async function checkPage(browser, base, rel, html, shotPrefix) {
  const fails = [];
  // raw HTML: what link previews and crawlers see
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  if (!title || /^Musician$/i.test(title)) fails.push("no real <title>");
  if (!/<meta name="description" content="[^"]{20,}/.test(html)) fails.push("missing/short meta description");
  if (!/og:image/.test(html)) fails.push("no share image (og:image)");
  for (const [w, h, tag] of [[1440, 900, "desktop"], [390, 844, "phone"]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } }), pg = await ctx.newPage();
    const errs = [], ext = new Set();
    pg.on("pageerror", e => errs.push(String(e.message || e)));
    pg.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
    pg.on("request", r => { const u = new URL(r.url()); if (!u.href.startsWith(base) && !u.protocol.startsWith("data") && !EMBED_HOSTS.test(u.hostname)) ext.add(u.hostname); });
    pg.on("response", r => { if (r.status() >= 400 && r.url().startsWith(base) && !/favicon/.test(r.url())) errs.push(r.status() + " " + r.url().slice(base.length)); });
    await pg.goto(base + rel, { waitUntil: "load" });
    await pg.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await pg.waitForTimeout(250);
    await pg.evaluate(() => window.scrollTo(0, 0));
    // let entrance animations and fades settle before judging colours (capped, so endless animations can't stall the audit)
    await pg.evaluate(() => Promise.race([Promise.all(document.getAnimations().map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 5000))]));
    await pg.waitForTimeout(150);
    if (await pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)) fails.push(tag + ": sideways scrolling");
    const broken = await pg.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map(i => i.getAttribute("src")));
    if (broken.length) fails.push(tag + ": broken images " + broken.join(", "));
    if (errs.length) fails.push(tag + ": " + errs.slice(0, 3).join(" | "));
    if (ext.size) fails.push(tag + ": outside requests to " + [...ext].join(", "));
    if (tag === "desktop") {
      await pg.addScriptTag({ content: axeSrc });
      const v = await pg.evaluate(() => axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "best-practice"] }).then(r => r.violations.map(x => x.id + " ×" + x.nodes.length + " (" + x.nodes[0].target.join(" ") + ")")));
      if (v.length) fails.push("accessibility: " + v.join("; "));
    }
    if (SHOTS) { fs.mkdirSync(path.join(WORK, "shots"), { recursive: true }); await pg.screenshot({ path: path.join(WORK, "shots", shotPrefix + "-" + rel.replace(/\.html$/, "").replace(/\W+/g, "_") + "-" + tag + ".png"), fullPage: true }); }
    await ctx.close();
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false }), np = await nojs.newPage();
  await np.goto(base + rel); const text = (await np.innerText("main").catch(() => "")).replace(/\s+/g, " ").trim(); await nojs.close();
  if (text.length < 20) fails.push("no content without JavaScript");   // characters, so a deliberately short page (e.g. Contact: one email) still passes
  return fails;
}

(async () => {
  fs.rmSync(WORK, { recursive: true, force: true }); fs.mkdirSync(WORK, { recursive: true });
  // test assets for the identity variant (removed again at the end)
  const TA = path.join(ROOT, "assets", "_audit"); fs.mkdirSync(TA, { recursive: true });
  const sharp = require("sharp");
  await sharp({ create: { width: 1600, height: 1000, channels: 3, background: { r: 92, g: 118, b: 140 } } })
    .composite([{ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs><radialGradient id="g" cx=".7" cy=".35" r=".7"><stop offset="0" stop-color="#d9c7a0"/><stop offset=".55" stop-color="#5c768c"/><stop offset="1" stop-color="#1d2a3a"/></radialGradient></defs><rect width="1600" height="1000" fill="url(#g)"/></svg>'), top: 0, left: 0 }])
    .jpeg().toFile(path.join(TA, "hero-colour.jpg"));
  fs.writeFileSync(path.join(TA, "wordmark.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 80"><path d="M10 60 C 60 10, 90 70, 140 30 S 220 60, 260 25 S 340 55, 390 20" fill="none" stroke="#222" stroke-width="5" stroke-linecap="round"/></svg>');
  const variants = { main: path.join(ROOT, "content.js"), few: variant("few"), zh: variant("zh"), identity: variant("identity") };
  const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
  let total = 0, failed = 0; const summary = [];
  for (const theme of THEMES) {
    console.log(C.b("\n▸ " + theme));
    for (const [vn, file] of Object.entries(variants)) {
      const out = path.join(WORK, theme + "-" + vn);
      try { execFileSync(process.execPath, [path.join(__dirname, "build.js"), "--theme", theme, "--out", out, "--content", file], { stdio: "pipe" }); }
      catch (e) { failed++; total++; console.log(C.red("  ✖ " + vn + ": build failed\n" + String(e.stdout || "") + String(e.stderr || ""))); continue; }
      const srv = await serve(out), base = "http://localhost:" + srv.address().port + "/";
      const pages = pagesIn(out).concat(["no-such-page"]);   // the last one exercises the 404 page
      let vFail = 0;
      for (const rel of pages) {
        const file404 = rel === "no-such-page", html = fs.readFileSync(path.join(out, file404 ? "404.html" : rel), "utf8");
        let fails = await checkPage(browser, base, rel, html, theme + "-" + vn);
        if (file404) fails = fails.filter(f => !/description|share image|404 /.test(f));
        total++;
        if (fails.length) { failed++; vFail++; console.log(C.red("  ✖ " + vn + " " + rel)); fails.forEach(f => console.log(C.red("      " + f))); }
      }
      srv.close();
      console.log((vFail ? C.red("  ✖ ") : C.grn("  ✓ ")) + vn + C.dim("  (" + pages.length + " pages × desktop + phone)"));
      summary.push([theme, vn, vFail ? "✖ " + vFail + " failing" : "✓"]);
    }
  }
  await browser.close();
  fs.rmSync(TA, { recursive: true, force: true });
  console.log("\n" + summary.map(([t, v, r]) => "  " + t.padEnd(11) + v.padEnd(10) + r).join("\n"));
  console.log((failed ? C.red(C.b("\n✖ " + failed + " of " + total + " page checks failed")) : C.grn(C.b("\n✓ All " + total + " page checks passed"))) +
    C.dim("   (variants: main = content.js, few = one work only, zh = with Chinese, identity = statement + wordmark + renamed sections + palette from a colourful photo)\n"));
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(C.red("Audit crashed: ") + (e.stack || e)); process.exit(1); });
