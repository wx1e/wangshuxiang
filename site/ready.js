#!/usr/bin/env node
/* Launch readiness: what is still missing before the site goes live.
   Run:  npm run ready            (reads content.js)
         npm run ready -- --content other.js
   It changes nothing. Blocking items must be fixed before launch; the others are recommended.
   The final run is:  npm run ready  →  fill what it lists  →  npm run final  (build + all checks). */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");

const ROOT = path.join(__dirname, "..");
const ci = process.argv.indexOf("--content");
const file = ci > -1 ? path.resolve(process.argv[ci + 1]) : path.join(ROOT, "content.js");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(file, "utf8"), ctx, { filename: path.basename(file), timeout: 1000 });
const S = ctx.window.SITE || {};

const tx = v => (v == null ? "" : typeof v === "object" ? (v.en || Object.values(v)[0] || "") : String(v)).trim();
const arr = v => (Array.isArray(v) ? v : []);
const exists = p => p && fs.existsSync(path.join(ROOT, p));
const P = S.person || {}, M = S.meta || {}, C = S.contact || {}, PR = S.press || {}, PE = S.performance || {}, TE = S.teaching || {};

const block = [], rec = [], ok = [];
const need = (cond, msg, list) => (cond ? ok.push(msg) : list.push(msg));

/* blocking: the site would be wrong or broken without these */
need(/^https:\/\/[^/]+/.test(tx(M.siteUrl)), "meta.siteUrl: the real address, e.g. https://wangshuxiang.com", block);
need(tx(P.name) && !/Lena Moreau/.test(tx(P.name)), "person.name is set (not the sample)", block);
need(exists(P.heroImage), "person.heroImage file exists", block);
need(tx(C.email) || arr(C.links).length, "contact: an email or a contact link", block);
const LA = S.launch || {};
need(LA.emailPublicOk === true, "launch.emailPublicOk: true once she confirms the email may be shown", block);
const photos = arr(PR.photos);
need(LA.photoRightsOk === true, "launch.photoRightsOk: true once she confirms the photos may be used", block);
const missingFiles = photos.filter(p => !exists(p.src));
need(!missingFiles.length, "every press photo file exists" + (missingFiles.length ? " (missing: " + missingFiles.map(p => p.src).join(", ") + ")" : ""), block);
const emptyMedia = arr(PE.media).filter(m => !tx(m.url));
need(!emptyMedia.length, "every video/recording has a link" + (emptyMedia.length ? " (" + emptyMedia.length + " empty)" : ""), block);
need(!fs.existsSync(path.join(ROOT, "CNAME")) || /\./.test(fs.readFileSync(path.join(ROOT, "CNAME"), "utf8")), "CNAME (if used) holds the domain", block);

/* recommended: the site works without them, but it is more hers with them */
need(tx(P.statement), "person.statement: one line in her own words", rec);
need(arr(C.social).some(s => tx(s.url)), "contact.social: YouTube / Instagram links", rec);
need(arr(S.events).length, "events: upcoming concerts (or leave empty on purpose)", rec);
need(tx(TE.trialNote) || arr(TE.faq).length, "teaching.trialNote: how lessons are booked (in person / online, where)", rec);
need(fs.existsSync(path.join(ROOT, "CNAME")), "CNAME file with the domain (copy CNAME.example)", rec);

const c = (n, s) => process.stdout.isTTY ? "\x1b[" + n + "m" + s + "\x1b[0m" : s;
console.log(c(1, "Launch readiness") + "  (" + path.basename(file) + ")\n");
if (block.length) { console.log(c(31, "Must fix before launch")); block.forEach(m => console.log("  ✖ " + m)); console.log(""); }
if (rec.length) { console.log(c(33, "Recommended")); rec.forEach(m => console.log("  • " + m)); console.log(""); }
console.log(c(32, "Done (" + ok.length + ")")); ok.forEach(m => console.log(c(2, "  ✓ " + m)));
console.log("\n" + (block.length ? c(31, "Not ready: " + block.length + " to fix.") : c(32, "Ready. Run: npm run final")));
process.exit(block.length ? 1 : 0);
