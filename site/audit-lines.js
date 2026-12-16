// line-break audit: stranded last words (orphans), very short last lines, over-long measure, per page and viewport
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const [dist, label] = process.argv.slice(2).map((a, i) => i === 0 ? require("path").resolve(a) : a);
const types = { '.html':'text/html','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html';
  fs.readFile(p, (e, b) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': types[path.extname(p)] || 'application/octet-stream' }); r.end(b); } }); }).listen(0);
(async () => {
  const port = srv.address().port, b = await chromium.launch(); let total = 0; const rows = [];
  for (const [vw, vh, dev] of [[390, 844, 'phone'], [1440, 900, 'desktop']]) {
    const pg = await b.newPage({ viewport: { width: vw, height: vh } });
    for (const f of ['index', 'biography', 'recordings', 'teaching', 'contact']) {
      await pg.goto(`http://localhost:${port}/${f}.html`); await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(300);
      const res = await pg.evaluate(() => {
        const out = [];
        // decorative ordinal markers ("01", "02" …, or the same made by CSS counters) are not allowed: see docs/DESIGN-BRIEF.md
        document.querySelectorAll('body *').forEach(el => {
          if (!el.offsetParent || el.closest('script,style')) return;
          const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim();
          const before = getComputedStyle(el, '::before').content.replace(/^"|"$/g, '');
          const isCounter = /counter\(/.test(getComputedStyle(el, '::before').content) || /^0[1-9]$/.test(before);
          if (/^0[1-9]$/.test(own) || isCounter) out.push({ issues: 'ordinal-marker', tag: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''), last: own || before || 'counter', text: el.parentElement.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) });
        });
        document.querySelectorAll('h1,h2,h3,h4,p,li,dd,dt,figcaption,blockquote,summary,a,span').forEach(el => {
          if (el.closest('[hidden],.sr-only,.visually-hidden') || !el.offsetParent) return;
          // only leaf-ish text blocks
          if ([...el.children].some(c => getComputedStyle(c).display === 'block')) return;
          const txt = el.textContent.replace(/\s+/g, ' ').trim(); if (txt.split(' ').length < 3 || txt.length < 30) return;   // short labels and links are not running text
          const r = document.createRange(); r.selectNodeContents(el);
          const rects = [...r.getClientRects()].filter(x => x.width > 1);
          const lines = []; rects.forEach(x => { const l = lines.find(l => Math.abs(l.top - x.top) < 4); if (l) { l.l = Math.min(l.l, x.left); l.r = Math.max(l.r, x.right); } else lines.push({ top: x.top, l: x.left, r: x.right }); });
          if (lines.length < 2) return;
          lines.sort((a, b) => a.top - b.top);
          const last = lines[lines.length - 1], widest = Math.max(...lines.map(l => l.r - l.l));
          // find the words on the last line
          const words = txt.split(' '); let lastWords = '';
          const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); const pieces = [];
          while (tw.nextNode()) { const n = tw.currentNode; for (let i = 0; i < n.length; i++) { const rr = document.createRange(); rr.setStart(n, i); rr.setEnd(n, i + 1); const b = rr.getBoundingClientRect(); if (b.width && Math.abs(b.top - last.top) < 4) pieces.push(n.data[i]); } }
          lastWords = pieces.join('').trim();
          const ratio = (last.r - last.l) / widest, nWords = lastWords ? lastWords.split(/\s+/).length : 0;
          const fs = parseFloat(getComputedStyle(el).fontSize), cpl = widest / (fs * 0.5);
          const issues = [];
          if (nWords === 1) issues.push('orphan');
          else if (ratio < 0.2) issues.push('short-last');
          if (el.matches('p,li,dd') && lines.length > 1 && txt.length > 80 && cpl > 85 && fs < 22) issues.push('long-measure~' + Math.round(cpl));
          if (issues.length) out.push({ issues: issues.join(','), tag: el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''), last: lastWords.slice(0, 40), text: txt.slice(0, 60) });
        });
        return out;
      });
      res.forEach(x => rows.push(`${dev}\t${f}\t${x.issues}\t${x.tag}\t«${x.last}»\t${x.text}`)); total += res.length;
    }
    await pg.close();
  }
  console.log(`${label}: ${total} line issues`); rows.forEach(r => console.log(r));
  await b.close(); srv.close();
})();
