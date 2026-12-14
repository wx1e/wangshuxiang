#!/usr/bin/env node
/* Build: content.js + assets  →  dist/ (finished static website)
   npm run build        build the site into dist/
   npm run check        only check content.js for mistakes
   npm start            build, then preview at http://localhost:8080
   You shouldn't need to edit this file. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const { render, loadLayout, LABELS, MULTI_THEMES } = require("./render");

const ROOT = path.resolve(__dirname, ".."), SITE = __dirname;
const oi = process.argv.indexOf("--out");   // build into another folder, e.g. --out dist-score (lets several builds run at once)
const OUT = path.resolve(ROOT, oi > -1 && process.argv[oi + 1] ? process.argv[oi + 1] : "dist");
const CHECK_ONLY = process.argv.includes("--check");
const THEMES = ["artist", "studio", "stage", "recital"].concat(
  fs.existsSync(path.join(__dirname, "layouts")) ? fs.readdirSync(path.join(__dirname, "layouts")).filter(f => /^[a-z-]+\.js$/.test(f) && !f.endsWith(".client.js")).map(f => f.replace(/\.js$/, "")) : []);
const KNOWN_KEYS = ["launch", "theme", "order", "languages", "accent", "meta", "person", "teaching", "performance", "events",
  "recordings", "repertoire", "press", "testimonials", "about", "contact", "facts", "labels", "projects", "palette"];
const RASTER = /\.(jpe?g|png|webp|avif|tiff?)$/i;

const C = { red: s => "\x1b[31m" + s + "\x1b[0m", yel: s => "\x1b[33m" + s + "\x1b[0m", grn: s => "\x1b[32m" + s + "\x1b[0m", dim: s => "\x1b[2m" + s + "\x1b[0m", b: s => "\x1b[1m" + s + "\x1b[0m" };
const errors = [], warnings = [];
const err = m => errors.push(m), warn = m => warnings.push(m);

/* ---------------- 1. read content.js safely ---------------- */
function loadContent() {
  const ci = process.argv.indexOf("--content");   // build from another content file (used by the audit's test variants)
  const file = ci > -1 && process.argv[ci + 1] ? path.resolve(process.argv[ci + 1]) : path.join(ROOT, "content.js");
  const code = fs.readFileSync(file, "utf8");
  const ctx = { window: {} };
  try {
    vm.runInNewContext(code, ctx, { filename: "content.js", timeout: 1000 });
  } catch (e) {
    const m = String(e.stack || "").match(/content\.js:(\d+)/);
    const line = m ? +m[1] : null;
    console.error(C.red(C.b("\n✖ content.js has a mistake" + (line ? " on line " + line : "") + ":")) + " " + e.message);
    if (line) {
      const lines = code.split("\n");
      for (let i = Math.max(1, line - 2); i <= Math.min(lines.length, line + 1); i++)
        console.error((i === line ? C.red("→ ") : "  ") + C.dim(String(i).padStart(4)) + "  " + lines[i - 1]);
    }
    console.error(C.yel("\nCommon causes: a missing comma between items, a missing quote, or a } / ] that doesn't match.\n" +
      "Note: the line shown is where the problem was noticed. The real mistake is often on the line just above it.\n" +
      "Nothing was published. The live site still shows the last good version.\n"));
    process.exit(1);
  }
  if (!ctx.window.SITE) { console.error(C.red("✖ content.js must start with  window.SITE = { … }")); process.exit(1); }
  return ctx.window.SITE;
}

/* ---------------- 2. check the content ---------------- */
const isExt = u => /^(https?:|mailto:|tel:)/i.test(u || "");
const exists = p => p && fs.existsSync(path.join(ROOT, p.replace(/^\.?\//, "")));
const tx = v => v == null ? "" : typeof v === "object" ? (v.en || Object.values(v)[0] || "") : String(v);

function validate(S) {
  S.theme = S.theme || "artist";
  const ti = process.argv.indexOf("--theme"); if (ti > -1 && process.argv[ti + 1]) S.theme = process.argv[ti + 1];   // preview another theme: npm run build -- --theme stage
  if (!THEMES.includes(S.theme)) err('theme "' + S.theme + '" is unknown. Use one of: ' + THEMES.join(", "));
  S.languages = (S.languages && S.languages.length) ? S.languages : ["en"];
  S.languages.forEach(l => { if (!LABELS[l]) err('languages: "' + l + '" is not supported (use "en" and/or "zh")'); });
  Object.keys(S).forEach(k => { if (!KNOWN_KEYS.includes(k)) warn('Unknown setting "' + k + '" is ignored. Check the spelling.'); });
  if (S.facts && S.facts.length) warn("facts: numbers are no longer shown anywhere. You can delete this block.");
  const P = S.person = S.person || {};
  if (!tx(P.name)) err("person.name is required");
  if (!tx(P.title)) warn("person.title is empty (e.g. \"Pianist\")");
  S.meta = S.meta || {};
  if (!S.meta.siteUrl && process.env.SITE_URL) S.meta.siteUrl = process.env.SITE_URL;   // set automatically when GitHub publishes
  if (!S.meta.siteUrl) warn('meta.siteUrl is empty. Add the site address (e.g. "https://lenamoreau.com") so link previews, Google and the sitemap work fully.');
  else if (!/^https:\/\/[^/]+/.test(S.meta.siteUrl)) err('meta.siteUrl must start with https://, e.g. "https://lenamoreau.com"');
  if (S.accent && !/^#[0-9a-f]{3,8}$/i.test(S.accent)) err('accent must be a colour like "#2f5d50"');
  if (S.palette && S.palette !== "photo") err('palette can be "photo" (colours taken from the home photo) or left empty');
  /* social links: forgive common AI/hand-edit slips (platform/name instead of label, http://, no label at all) */
  const CO = S.contact = S.contact || {};
  const SOCIAL_NAMES = { "instagram.com": "Instagram", "youtube.com": "YouTube", "youtu.be": "YouTube", "facebook.com": "Facebook", "soundcloud.com": "SoundCloud", "spotify.com": "Spotify", "tiktok.com": "TikTok", "x.com": "X", "twitter.com": "X", "linkedin.com": "LinkedIn", "vimeo.com": "Vimeo", "bandcamp.com": "Bandcamp", "music.apple.com": "Apple Music", "xiaohongshu.com": "Xiaohongshu", "bilibili.com": "Bilibili", "weibo.com": "Weibo" };
  CO.social = (CO.social || []).filter(x => x && tx(x.url)).map((x, i) => {
    const s = Object.assign({}, x), where = "contact.social[" + (i + 1) + "]";
    if (/^http:\/\//i.test(s.url)) { s.url = s.url.replace(/^http:/i, "https:"); warn(where + ": link changed to https:// (" + s.url + ")"); }
    if (!tx(s.label)) {
      const host = (() => { try { return new URL(s.url).hostname.replace(/^www\.|^m\./, ""); } catch (e) { return ""; } })();
      const known = Object.keys(SOCIAL_NAMES).find(h => host === h || host.endsWith("." + h));
      const lab = tx(s.platform) || tx(s.name) || tx(s.title) || (known && SOCIAL_NAMES[known]) || host;
      s.label = /^youtube$/i.test(lab) ? "YouTube" : lab;
      warn(where + ': uses "' + (s.platform ? "platform" : s.name ? "name" : "no label") + '" — showing it as "' + s.label + '". The usual form is { label: "' + s.label + '", url: "…" }');
    }
    return s;
  });
  Object.keys(CO).forEach(k => { if (!["email", "phone", "responseTime", "management", "pressEmail", "formEndpoint", "social"].includes(k)) warn('contact.' + k + ' is not used by any design, so it does nothing'); });
  if (S.labels) Object.keys(S.labels).forEach(k => { if (!LABELS.en[k]) warn('labels: "' + k + '" is not a known label name, so it does nothing (see README)'); });
  (S.projects || []).forEach((p, i) => {
    const where = "projects[" + (i + 1) + "]";
    if (!p || !tx(p.title)) err(where + ": title is missing");
    if (p && p.until && !/^\d{4}(-\d{2}){0,2}$/.test(String(p.until))) err(where + ': until must look like "2027" or "2027-05" (the project hides after it)');
    if (p && p.link && !isExt(p.link)) err(where + ": link must start with https://");
  });

  (S.events || []).forEach((e, i) => {
    const where = "events[" + (i + 1) + "]" + (e && e.date ? " (" + e.date + ")" : "");
    if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date || "") || isNaN(new Date(e.date))) err(where + ': date must look like "2027-02-14"');
    if (e && e.time && !/^\d{1,2}:\d{2}$/.test(e.time)) err(where + ': time must look like "19:30"');
    if (e && !tx(e.venue) && !tx(e.place)) err(where + ": venue is missing");
    if (e && e.link && !isExt(e.link)) err(where + ": link must start with https://");
  });

  // local files: images that are missing are dropped (with a warning) so the page never shows a broken image
  const imgField = (obj, key, label) => { if (obj && obj[key] && !isExt(obj[key]) && !exists(obj[key])) { warn(label + ': file "' + obj[key] + '" not found, so it is left out'); obj[key] = ""; } };
  imgField(P, "portrait", "person.portrait"); imgField(P, "heroImage", "person.heroImage"); imgField(P, "wordmark", "person.wordmark"); imgField(P, "wordmarkLight", "person.wordmarkLight");
  const AB = S.about || {}; imgField(AB, "photo", "about.photo"); imgField(AB, "resume", "about.resume");
  (S.recordings || []).forEach((r, i) => imgField(r, "cover", "recordings[" + (i + 1) + "].cover"));
  const PR = S.press || {}; imgField(PR, "kit", "press.kit");
  if (PR.photos) PR.photos = PR.photos.filter((ph, i) => { if (!exists(ph.src)) { warn("press.photos[" + (i + 1) + ']: "' + ph.src + '" not found, so it is left out'); return false; } if (ph.hires && !exists(ph.hires)) ph.hires = ph.src; return true; });
  const dl = (arr, label) => (arr || []).filter((d, i) => { if (isExt(d.file) || exists(d.file)) return true; warn(label + "[" + (i + 1) + ']: "' + d.file + '" not found, so the download link is hidden'); return false; });
  if (AB.downloads) AB.downloads = dl(AB.downloads, "about.downloads");
  if (PR.files) PR.files = dl(PR.files, "press.files");
  const PE = S.performance || {}; imgField(PE, "riderLink", "performance.riderLink");
  if (PE.listen) { const arr = Array.isArray(PE.listen) ? PE.listen : [PE.listen];
    PE.listen = arr.filter((x, i) => { if (x && x.file && (isExt(x.file) || exists(x.file))) return true; warn("performance.listen[" + (i + 1) + ']: audio file "' + (x && x.file) + '" not found, so it is left out'); return false; }); }
  (PE.media || []).forEach((m, i) => { if (!m.url) warn("performance.media[" + (i + 1) + "] (" + tx(m.title) + "): no link yet, so a placeholder box is shown"); else if (!isExt(m.url)) err("performance.media[" + (i + 1) + "]: link must start with https://"); });
  ((S.contact || {}).social || []).forEach((s, i) => { if (!isExt(s.url)) err("contact.social[" + (i + 1) + "]: link must start with https://"); });
  if (!(S.contact || {}).email && !((S.contact || {}).management || []).length) warn("contact: no email and no management, so visitors can't reach you");
  if (S.theme === "artist" && !P.heroImage) warn("person.heroImage is missing. The artist theme needs a landscape photo for the home page.");
  return S;
}

/* ---------------- helpers ---------------- */
const rmrf = p => fs.rmSync(p, { recursive: true, force: true });
const mkdirp = p => fs.mkdirSync(p, { recursive: true });
function copyDir(src, dst) { mkdirp(dst); for (const f of fs.readdirSync(src, { withFileTypes: true })) { if (f.name.startsWith(".")) continue; const a = path.join(src, f.name), b = path.join(dst, f.name); f.isDirectory() ? copyDir(a, b) : fs.copyFileSync(a, b); } }
const hash = s => crypto.createHash("sha1").update(s).digest("hex").slice(0, 8);
const escA = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/* ---------------- 3. images ---------------- */
async function processImages(S, sharp) {
  const refs = new Set(), P = S.person, AB = S.about || {}, PR = S.press || {};
  [P.portrait, P.heroImage, AB.photo].forEach(x => x && refs.add(x));
  (S.recordings || []).forEach(r => r.cover && refs.add(r.cover));
  (PR.photos || []).forEach(p => refs.add(p.src));
  const man = {};
  for (const ref of refs) {
    if (isExt(ref)) continue;
    const abs = path.join(ROOT, ref.replace(/^\.?\//, ""));
    let meta; try { meta = await sharp(abs).metadata(); } catch (e) { warn('"' + ref + '" could not be read as an image'); continue; }
    if (!RASTER.test(ref)) { man[ref] = { w: meta.width, h: meta.height, src: ref }; continue; }
    const rot = (meta.orientation || 1) >= 5; const W = rot ? meta.height : meta.width, H = rot ? meta.width : meta.height;
    const base = "assets/_img/" + path.basename(ref).replace(/\.[^.]+$/, "").replace(/[^\w-]+/g, "-") + "-" + hash(ref + fs.statSync(abs).mtimeMs);
    const widths = [480, 960, 1600, 2400].filter(w => w < W).concat([Math.min(W, 2400)]);
    const uniq = [...new Set(widths)];
    const webp = [];
    for (const w of uniq) {
      const out = base + "-" + w + ".webp";
      await sharp(abs).rotate().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(OUT, out));
      webp.push({ w, src: out });
    }
    const fw = Math.min(W, 1600), fallback = base + "-" + fw + ".jpg";
    await sharp(abs).rotate().resize({ width: fw }).flatten({ background: "#ffffff" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, fallback));
    man[ref] = { w: W, h: H, src: fallback, webp };
    if (meta.size > 2.5e6 || W > 5000) warn('"' + ref + '" is very large (' + Math.round((meta.size || 0) / 1e6) + " MB). Fine: the site uses resized copies.");
  }
  return man;
}

function makeImg(man, base, preloads) {
  return function (src, o) {
    if (!src) return "";
    const m = man[src], url = p => isExt(p) ? p : base + p;
    const attrs = (o.cls ? ' class="' + o.cls + '"' : "") + (o.style ? ' style="' + escA(o.style) + '"' : "") +
      (m && m.w ? ' width="' + m.w + '" height="' + m.h + '"' : "") +
      (o.priority ? ' fetchpriority="high" loading="eager"' : ' loading="lazy"') + ' decoding="async" alt="' + escA(o.alt || "") + '"';
    if (!m || !m.webp) return '<img src="' + escA(url(m ? m.src : src)) + '"' + attrs + ">";
    const srcset = m.webp.map(x => url(x.src) + " " + x.w + "w").join(", ");
    if (o.priority && preloads) preloads.push('<link rel="preload" as="image" type="image/webp" imagesrcset="' + escA(srcset) + '" imagesizes="' + escA(o.sizes || "100vw") + '" fetchpriority="high">');
    return '<picture><source type="image/webp" srcset="' + escA(srcset) + '" sizes="' + escA(o.sizes || "100vw") + '"><img src="' + escA(url(m.src)) + '"' + attrs + "></picture>";
  };
}

/* ---------------- 3b. YouTube thumbnails, self-hosted ----------------
   Visitors' browsers then contact YouTube only when they press play (privacy + speed).
   Cached in .cache/yt between builds; if a download fails, the page uses YouTube's own image. */
function fetchBuf(url) {
  return new Promise((res, rej) => require("https").get(url, r => {
    if (r.statusCode !== 200) { r.resume(); return rej(new Error("HTTP " + r.statusCode)); }
    const c = []; r.on("data", d => c.push(d)); r.on("end", () => res(Buffer.concat(c)));
  }).on("error", rej).setTimeout(15000, function () { this.destroy(new Error("timeout")); }));
}
async function youtubeThumbs(S, sharp) {
  const ids = new Set(), re = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/;
  ((S.performance || {}).media || []).forEach(m => { const x = (m.url || "").match(re); if (x) ids.add(x[1]); });
  const map = {}, cache = path.join(ROOT, ".cache", "yt"); let failed = 0;
  if (!ids.size) return map;
  mkdirp(cache); mkdirp(path.join(OUT, "assets/_img/yt"));
  for (const id of ids) {
    const cached = path.join(cache, id + ".jpg");
    try {
      if (!fs.existsSync(cached)) {
        let buf; try { buf = await fetchBuf("https://i.ytimg.com/vi/" + id + "/maxresdefault.jpg"); } catch (e) { buf = await fetchBuf("https://i.ytimg.com/vi/" + id + "/hqdefault.jpg"); }
        fs.writeFileSync(cached, buf);
      }
      const out = "assets/_img/yt/" + id + ".webp";
      await sharp(cached).resize({ width: 960, height: 540, fit: "cover" }).webp({ quality: 74 }).toFile(path.join(OUT, out));
      map[id] = out;
    } catch (e) { failed++; }
  }
  if (failed) warn(failed + " YouTube thumbnail(s) could not be downloaded, so those use YouTube's own image");
  return map;
}

/* ---------------- 4. fonts (self-hosted) ---------------- */
const FONTS = {
  artist:  [["@fontsource-variable/bodoni-moda", ["opsz.css", "opsz-italic.css"]], ["@fontsource/schibsted-grotesk", ["400.css", "500.css"]]],
  studio:  [["@fontsource-variable/newsreader", ["opsz.css", "opsz-italic.css"]], ["@fontsource/inter-tight", ["400.css", "500.css", "600.css"]]],
  stage:   [["@fontsource-variable/archivo", ["wdth.css"]], ["@fontsource/inter", ["400.css", "500.css", "600.css"]]],
  recital: [["@fontsource/cormorant-garamond", ["400.css", "500.css", "600.css", "400-italic.css"]], ["@fontsource/eb-garamond", ["400.css", "500.css", "400-italic.css"]]]
};
function buildFonts(theme) {
  let css = "", preload = null;
  const LAY = loadLayout(theme), list = (LAY && LAY.fonts) || FONTS[theme] || [];
  const dst = path.join(OUT, "assets/_site/fonts"); mkdirp(dst);
  for (const [pkg, files] of list) {
    const dir = path.join(ROOT, "node_modules", pkg);
    if (!fs.existsSync(dir)) { warn("Font package " + pkg + ' is missing. Run "npm install". System fonts are used for now.'); continue; }
    for (const f of files) {
      let c = fs.readFileSync(path.join(dir, f), "utf8");
      c = c.replace(/font-family: '([^']+) Variable'/g, "font-family: '$1'")
           .replace(/,\s*url\([^)]*\.woff\)[^;]*/g, "")
           .replace(/url\(\.\/files\/([^)]+\.woff2)\)/g, (_, name) => {
             fs.copyFileSync(path.join(dir, "files", name), path.join(dst, name));
             if (!preload && /latin-(opsz|wdth|400)-normal|latin-400-normal/.test(name) && !/ext/.test(name)) preload = "assets/_site/fonts/" + name;
             return "url(fonts/" + name + ")";
           });
      css += c + "\n";
    }
  }
  return { css, preload };
}

/* ---------------- 4b. palette from the home photograph (palette: "photo") ---------------- */
const hx2 = h => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map(c => c + c).join(""); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const lum = ([r, g, b]) => { const f = c => (c /= 255) <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
function hsl2rgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map(v => Math.round(v * 255));
}
const toHex = c => "#" + c.map(v => v.toString(16).padStart(2, "0")).join("");
const rgba = (c, a) => "rgba(" + c.join(",") + "," + a + ")";
async function photoPalette(S, sharp, theme) {
  const src = S.person.heroImage || S.person.portrait;
  if (!src || !exists(src)) { warn('palette "photo": no home photo found, so the theme keeps its own colours'); return ""; }
  const { data, info } = await sharp(path.join(ROOT, src)).rotate().resize(48, 48, { fit: "cover" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let x = 0, y = 0, sw = 0, sSum = 0, n = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    const r = data[i] / 255, g = data[i + 1] / 255, bl = data[i + 2] / 255, mx = Math.max(r, g, bl), mn = Math.min(r, g, bl), l = (mx + mn) / 2, d = mx - mn;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)); n++; sSum += s;
    if (d === 0 || l < 0.08 || l > 0.95) continue;
    let h = mx === r ? ((g - bl) / d) % 6 : mx === g ? (bl - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360;
    const w = s * (1 - Math.abs(2 * l - 1)); x += Math.cos(h * Math.PI / 180) * w; y += Math.sin(h * Math.PI / 180) * w; sw += w;
  }
  const sat = sSum / n;
  if (!sw || sat < 0.05) { warn('palette "photo": the home photo is almost colourless, so the theme keeps its own colours'); return ""; }
  const H = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360, s = Math.min(0.5, sat);
  const themeCss = fs.readFileSync(path.join(SITE, "themes", theme + ".css"), "utf8");
  const bgHex = (themeCss.match(/--bg:\s*(#[0-9a-f]{3,6})/i) || [, "#ffffff"])[1];
  const dark = lum(hx2(bgHex)) < 0.2;
  const pick = (sat2, from, step, bg, min) => { let L = from; for (let i = 0; i < 60; i++) { const c = hsl2rgb(H, sat2, L); if (contrast(c, bg) >= min) return c; L += step; } return dark ? [255, 255, 255] : [0, 0, 0]; };
  let v;
  if (!dark) {
    const bg = hsl2rgb(H, Math.min(0.22, 0.05 + s * 0.35), 0.945), card = hsl2rgb(H, Math.min(0.2, 0.04 + s * 0.3), 0.965);
    const ink = pick(Math.min(0.3, s * 0.6), 0.16, -0.01, bg, 12), muted = pick(Math.min(0.18, s * 0.4), 0.42, -0.01, bg, 5);
    const accent = pick(Math.min(0.6, s + 0.2), 0.40, -0.01, bg, 5.2);
    v = { bg, card, ink, muted, accent, line: hsl2rgb(H, Math.min(0.2, s * 0.4), 0.84), tint: hsl2rgb(H, Math.min(0.22, s * 0.45), 0.9), strong: ink };
  } else {
    const bg = hsl2rgb(H, Math.min(0.3, 0.06 + s * 0.4), 0.09), card = hsl2rgb(H, Math.min(0.28, 0.06 + s * 0.35), 0.12);
    const ink = pick(Math.min(0.2, s * 0.4), 0.9, 0.01, bg, 12), muted = pick(Math.min(0.16, s * 0.35), 0.68, 0.01, bg, 5);
    const accent = pick(Math.min(0.6, s + 0.2), 0.62, 0.01, bg, 5.2);
    v = { bg, card, ink, muted, accent, line: hsl2rgb(H, Math.min(0.18, s * 0.35), 0.2), tint: hsl2rgb(H, Math.min(0.2, s * 0.4), 0.15), strong: hsl2rgb(H, Math.min(0.15, s * 0.3), 0.34) };
  }
  // generic names every theme uses, plus the few theme-specific extras; screen only, so print stays black on white
  return "@media screen{:root{--bg:" + toHex(v.bg) + ";--card:" + toHex(v.card) + ";--ink:" + toHex(v.ink) + ";--muted:" + toHex(v.muted) +
    ";--line:" + toHex(v.line) + ";--line-strong:" + toHex(v.strong) + ";--bar-bg:" + rgba(v.bg, 0.94) + ";--accent:" + toHex(v.accent) +
    ";--accent-ink:" + toHex(v.accent) + ";--on-accent:" + toHex(v.bg) + ";--tint:" + toHex(v.tint) + ";--gold:" + toHex(v.accent) +
    ";--edge:" + rgba(v.accent, 0.44) + ";--staff:" + rgba(v.ink, 0.5) + "}}\n/* palette from " + src + ": hue " + Math.round(H) + "°, " + (dark ? "dark" : "light") + " */";
}

/* ---------------- 5. favicon + share image ---------------- */
function initials(name) {   // letters only (any script), so a stray symbol in the name can't break the icon
  const ini = tx(name).split(/\s+/).map(w => (w.match(/\p{L}/u) || [""])[0]).filter(Boolean).slice(0, 2).join("").toUpperCase();
  return (ini || "♪").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
const THEME_COLORS = { artist: ["#111110", "#f7f6f3"], studio: ["#2f5d50", "#f6f2ea"], stage: ["#0e0e10", "#e0b25a"], recital: ["#6e1f2b", "#fbf8f1"] };
function themeColors(theme) { const LAY = loadLayout(theme); return (LAY && LAY.colors) || THEME_COLORS[theme] || ["#111111", "#ffffff"]; }
async function makeIcons(S, sharp) {
  const [bg, fg] = themeColors(S.theme); const ini = initials(S.person.name);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="' + (S.accent && S.theme !== "artist" ? S.accent : bg) + '"/>' +
    '<text x="32" y="43" font-family="Georgia,Times,serif" font-size="' + (ini.length > 1 ? 26 : 34) + '" fill="' + fg + '" text-anchor="middle">' + ini + "</text></svg>";
  fs.writeFileSync(path.join(OUT, "favicon.svg"), svg);
  await sharp(Buffer.from(svg)).resize(180, 180).png().toFile(path.join(OUT, "apple-touch-icon.png"));
  await sharp(Buffer.from(svg)).resize(32, 32).png().toFile(path.join(OUT, "favicon-32.png"));
}
async function makeShare(S, sharp) {
  const src = S.meta.shareImage || S.person.heroImage || S.person.portrait;
  if (!src || !exists(src)) { warn("No share image: add person.heroImage or meta.shareImage for link previews"); return null; }
  const out = "assets/_img/share-" + hash(src + fs.statSync(path.join(ROOT, src)).mtimeMs) + ".jpg";
  await sharp(path.join(ROOT, src)).rotate().resize(1200, 630, { fit: "cover", position: "attention" }).flatten({ background: "#111" }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, out));
  return out;
}

/* ---------------- 6. structured data ---------------- */
function jsonLd(S, lang, abs, shareUrl, page) {
  const t = v => v == null ? "" : typeof v === "object" ? (v[lang] || v.en || "") : String(v);
  const P = S.person, site = S.meta.siteUrl ? S.meta.siteUrl.replace(/\/$/, "") + "/" : undefined;
  const person = { "@type": "Person", name: t(P.name), jobTitle: t(P.title) || undefined, url: site, image: shareUrl || undefined,
    description: t((S.about || {}).bio).replace(/\s+/g, " ").trim() || undefined,
    sameAs: ((S.contact || {}).social || []).map(s => s.url).filter(u => /^https?:/.test(u)) };
  const graph = [person];
  if (page === "home") {
    const today = new Date().toISOString().slice(0, 10);
    (S.events || []).filter(e => e.date >= today).forEach(e => graph.push({
      "@type": "MusicEvent", name: t(e.title) || t(P.name), startDate: e.date + (e.time ? "T" + e.time.padStart(5, "0") : ""),
      eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      location: { "@type": "Place", name: t(e.venue) || t(e.place), address: { "@type": "PostalAddress", addressLocality: t(e.city) || undefined } },
      performer: { "@type": "Person", name: t(P.name) }, description: t(e.with) || undefined, image: shareUrl || undefined,
      offers: e.link ? { "@type": "Offer", url: e.link } : undefined }));
  }
  return '<script type="application/ld+json">' + JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c") + "</script>";
}

/* ---------------- 7. pages ---------------- */
async function main() {
  const S = validate(loadContent());
  const report = () => {
    warnings.forEach(w => console.log(C.yel("  ! ") + w));
    errors.forEach(e => console.log(C.red("  ✖ ") + e));
  };
  if (errors.length) { console.log(C.red(C.b("\n✖ content.js needs fixing before the site can be built:"))); report(); console.log(C.yel("\nNothing was published. The live site still shows the last good version.\n")); process.exit(1); }
  if (CHECK_ONLY) { report(); console.log(C.grn("\n✓ content.js looks good" + (warnings.length ? " (" + warnings.length + " note" + (warnings.length > 1 ? "s" : "") + " above)" : "") + "\n")); return; }

  let sharp; try { sharp = require("sharp"); } catch (e) { console.error(C.red('✖ Run "npm install" first (image tools missing).')); process.exit(1); }
  rmrf(OUT); mkdirp(path.join(OUT, "assets/_img")); mkdirp(path.join(OUT, "assets/_site"));
  copyDir(path.join(ROOT, "assets"), path.join(OUT, "assets"));

  const theme = S.theme, langs = S.languages, MULTI = MULTI_THEMES.includes(theme) || !!loadLayout(theme);
  const fonts = buildFonts(theme);
  const palette = S.palette === "photo" ? await photoPalette(S, sharp, theme) : "";
  const css = [fs.readFileSync(path.join(SITE, "themes/base.css"), "utf8"), fonts.css, fs.readFileSync(path.join(SITE, "themes", theme + ".css"), "utf8"),
    palette, S.accent ? ":root{--accent:" + S.accent + ";--accent-ink:" + S.accent + "}" : ""].join("\n");
  const cssFile = "assets/_site/site." + hash(css) + ".css"; fs.writeFileSync(path.join(OUT, cssFile), css);
  const layClient = path.join(SITE, "layouts", theme + ".client.js");
  const js = fs.readFileSync(path.join(SITE, "client.js"), "utf8") + (fs.existsSync(layClient) ? "\n" + fs.readFileSync(layClient, "utf8") : "");
  const jsFile = "assets/_site/site." + hash(js) + ".js"; fs.writeFileSync(path.join(OUT, jsFile), js);

  const man = await processImages(S, sharp);
  const yt = await youtubeThumbs(S, sharp);
  await makeIcons(S, sharp);
  const share = await makeShare(S, sharp);

  const siteUrl = S.meta.siteUrl ? S.meta.siteUrl.replace(/\/$/, "") : "";
  const sitePath = siteUrl ? (new URL(siteUrl).pathname.replace(/\/$/, "") + "/") : "/";
  const langDir = l => l === langs[0] ? "" : l + "/";
  const fileOf = pg => pg === "home" ? "index.html" : pg + ".html";
  const urlPath = (pg, l) => langDir(l) + (pg === "home" ? "" : pg + ".html");
  const abs = (p) => siteUrl ? siteUrl + "/" + p : "";
  const today = new Date().toISOString().slice(0, 10), year = new Date().getFullYear();
  const sitemap = []; let built = 0;
  const [themeBg] = themeColors(theme);

  for (const lang of langs) {
    const pagesFor = render(S, { theme, page: "home", lang, langs, today, year, base: "", pageHref: () => "", img: () => "", ytThumb: () => "" }).pages;
    for (const page of pagesFor.concat(lang === langs[0] ? ["notfound"] : [])) {
      const is404 = page === "notfound";
      const base = is404 ? sitePath : (lang === langs[0] ? "" : "../");
      const preloads = [];
      const r = render(S, { theme, page, lang, langs, today, year, base,
        pageHref: (pg, l) => base + langDir(l) + (MULTI || pg === "home" ? fileOf(pg) : "index.html"), img: makeImg(man, base, preloads), ytThumb: id => yt[id] || "" });
      const htmlLang = lang === "zh" ? "zh-Hant" : lang;
      const canonical = !is404 && siteUrl ? abs(urlPath(page, lang)) : "";
      const alts = !is404 && siteUrl && langs.length > 1 ? langs.map(l => '<link rel="alternate" hreflang="' + (l === "zh" ? "zh-Hant" : l) + '" href="' + abs(urlPath(page, l)) + '">').join("") +
        '<link rel="alternate" hreflang="x-default" href="' + abs(urlPath(page, langs[0])) + '">' : "";
      const shareUrl = share ? (siteUrl ? abs(share) : base + share) : "";
      const head = [
        '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">',
        "<title>" + escA(r.title) + "</title>",
        '<meta name="description" content="' + escA(r.description) + '">',
        is404 ? '<meta name="robots" content="noindex">' : "",
        canonical ? '<link rel="canonical" href="' + canonical + '">' : "", alts,
        '<meta property="og:type" content="' + (page === "biography" ? "profile" : "website") + '">',
        '<meta property="og:title" content="' + escA(r.title) + '">', '<meta property="og:description" content="' + escA(r.description) + '">',
        canonical ? '<meta property="og:url" content="' + canonical + '">' : "",
        shareUrl ? '<meta property="og:image" content="' + escA(shareUrl) + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' : "",
        '<meta property="og:locale" content="' + (lang === "zh" ? "zh_TW" : "en_US") + '">',
        '<meta name="twitter:card" content="summary_large_image">',
        '<meta name="theme-color" content="' + themeBg + '">',
        '<link rel="icon" href="' + base + 'favicon.svg" type="image/svg+xml"><link rel="icon" href="' + base + 'favicon-32.png" sizes="32x32"><link rel="apple-touch-icon" href="' + base + 'apple-touch-icon.png">',
        fonts.preload ? '<link rel="preload" href="' + base + fonts.preload + '" as="font" type="font/woff2" crossorigin>' : "",
        preloads.join(""),
        '<link rel="stylesheet" href="' + base + cssFile + '">',
        '<script src="' + base + jsFile + '" defer></script>',
        !is404 && (page === "home" || page === "biography") ? jsonLd(S, lang, abs, share ? (siteUrl ? abs(share) : "") : "", page) : ""
      ].filter(Boolean).join("\n  ");
      const html = "<!DOCTYPE html>\n<html lang=\"" + htmlLang + "\" class=\"no-js\" data-theme=\"" + theme + "\">\n<head>\n  " + head +
        "\n  <script>document.documentElement.classList.replace('no-js','js')</script>\n</head>\n<body class=\"theme-" + theme + " page-" + (is404 ? "notfound" : page) + "\">\n" +
        '<a class="skip" href="#main">' + r.skip + "</a>\n" +
        '<header class="topbar" id="topbar">' + r.topbar + "</header>\n" +
        '<main id="main" tabindex="-1">' + r.main + "</main>\n" +
        '<footer class="footer" id="footer">' + r.footer + "</footer>\n</body>\n</html>\n";
      const outFile = is404 ? path.join(OUT, "404.html") : path.join(OUT, langDir(lang), fileOf(page));
      mkdirp(path.dirname(outFile)); fs.writeFileSync(outFile, html); built++;
      if (!is404 && siteUrl) sitemap.push({ loc: canonical, alts: langs.length > 1 ? langs.map(l => [l === "zh" ? "zh-Hant" : l, abs(urlPath(page, l))]) : [] });
    }
  }

  /* ---------------- 8. site files ---------------- */
  fs.writeFileSync(path.join(OUT, "robots.txt"), "User-agent: *\nAllow: /\n" + (siteUrl ? "Sitemap: " + siteUrl + "/sitemap.xml\n" : ""));
  if (siteUrl) fs.writeFileSync(path.join(OUT, "sitemap.xml"), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    sitemap.map(s => "  <url><loc>" + s.loc + "</loc><lastmod>" + today + "</lastmod>" + s.alts.map(([h, l]) => '<xhtml:link rel="alternate" hreflang="' + h + '" href="' + l + '"/>').join("") + "</url>").join("\n") + "\n</urlset>\n");
  fs.writeFileSync(path.join(OUT, ".nojekyll"), "");
  if (fs.existsSync(path.join(ROOT, "CNAME"))) fs.copyFileSync(path.join(ROOT, "CNAME"), path.join(OUT, "CNAME"));

  const size = d => fs.readdirSync(d, { withFileTypes: true }).reduce((a, f) => a + (f.isDirectory() ? size(path.join(d, f.name)) : fs.statSync(path.join(d, f.name)).size), 0);
  report();
  console.log(C.grn(C.b("\n✓ Built " + built + " pages")) + C.dim("  (" + theme + " theme, " + langs.join(" + ") + ", " + Math.round(size(OUT) / 1024) + " KB) → " + path.relative(ROOT, OUT) + "/"));
  console.log(C.dim("  Preview: npm start   ·   Publish: push to GitHub (it builds and deploys by itself)\n"));
}

main().catch(e => { console.error(C.red("✖ Build failed: ") + (e.stack || e)); process.exit(1); });
