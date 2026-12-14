#!/usr/bin/env node
/* npm run new-theme -- <name>        start a new theme from the starter
   npm run new-theme -- <name> --from score     …or as a copy of an existing plug-in theme */
"use strict";
const fs = require("fs"), path = require("path");
const name = process.argv[2], fi = process.argv.indexOf("--from"), from = fi > -1 ? process.argv[fi + 1] : "_starter";
const L = path.join(__dirname, "layouts"), Th = path.join(__dirname, "themes");
if (!name || !/^[a-z][a-z-]*$/.test(name)) { console.error('Usage: npm run new-theme -- <name>   (lowercase letters and "-" only)'); process.exit(1); }
if (["artist", "studio", "stage", "recital"].includes(name) || fs.existsSync(path.join(L, name + ".js"))) { console.error('A theme called "' + name + '" already exists.'); process.exit(1); }
if (!fs.existsSync(path.join(L, from + ".js"))) { console.error('No plug-in theme called "' + from + '" to copy from.'); process.exit(1); }
fs.copyFileSync(path.join(L, from + ".js"), path.join(L, name + ".js"));
fs.copyFileSync(path.join(Th, from + ".css"), path.join(Th, name + ".css"));
if (fs.existsSync(path.join(L, from + ".client.js"))) fs.copyFileSync(path.join(L, from + ".client.js"), path.join(L, name + ".client.js"));
fs.writeFileSync(path.join(L, name + ".md"), "# " + name + "\n\nStarted from `" + from + "` on " + new Date().toISOString().slice(0, 10) + ".\n\n" +
  "## Idea\n\n(One paragraph: what this version is about.)\n\n## Optional content fields\n\n(Fields this theme reads, with their fallbacks.)\n\n## Photo and recording tips\n\n");
console.log("Created site/layouts/" + name + ".js, site/themes/" + name + ".css and site/layouts/" + name + ".md\n\n" +
  "Next:\n  node site/build.js --theme " + name + " --out dist-" + name + "\n  DIST=dist-" + name + " node site/serve.js\n  npm run audit -- --theme " + name + "\n\n" +
  "For a design run with Claude/Fable, start from docs/DESIGN-BRIEF.md.");
