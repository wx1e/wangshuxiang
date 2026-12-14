# Instructions for AI assistants (Claude, ChatGPT / Codex, Cursor, Copilot)

This repository is the website of cellist **Wangshu Xiang**, published at https://wangshuxiang.com
through GitHub Pages. The owner is a musician, not a programmer. She will ask for changes in plain
words ("add my concert on March 3", "swap the home photo"). Your job is to make that change safely.

## The one rule

**Edit `content.js` (and add files to `assets/`). Do not touch anything else** unless she explicitly
asks for a design change. Everything on the site — text, concerts, videos, photos, links — comes
from `content.js`. The look (theme `silver`) is finished and was chosen on purpose.

Never edit `site/`, `.github/`, `package.json`, `CNAME` or `dist/` for a content request.

## How publishing works

- Every change that lands on `main` (a commit, or a merged pull request) rebuilds and publishes the site automatically (about 1–2 minutes).
- If `content.js` has a mistake, the build stops and **the live site keeps its last good version**.
  Nothing breaks publicly. Check the repository's **Actions** tab for the error.
- The site also rebuilds daily, so past concerts disappear by themselves.

## Before you commit

If you can run commands, run:

```
npm ci            # first time only
npm run check     # checks content.js, explains any mistake in plain words
npm start         # optional: preview at http://localhost:8080
```

If you cannot run commands (web chat), keep the JavaScript valid: every entry is
`key: "text",` — quotes around text, a comma after each item, matching `{ }` and `[ ]`.

## Common requests and where they go

| She says | Edit in `content.js` |
|---|---|
| Add a concert | `events: [ … ]` — `{ date: "2027-03-03", time: "19:30", city: "New York", venue: "…", title: "…", with: "…", works: ["Composer — Work"], link: "https://…" }`. Past dates hide themselves. |
| Add a video | `performance.media` — `{ title: "Composer — Work", url: "https://www.youtube.com/watch?v=…", group: "…" }`. Put it in an existing `group` if it fits. |
| New project / residency | `projects` — `{ title, dates, with, description, link, until: "2027-05", featured: true/false }`. Keep only 2–3 `featured: true`. |
| Update bio | `about.bio` (short, ~100 words) and `about.bioLong` (~300). Blank line = new paragraph. Update `about.bioUpdated: "YYYY-MM"`. |
| One-line statement | `person.statement` — only her own words. |
| Social links | `contact.social` — `{ label: "Instagram", url: "https://…" }` (YouTube, Instagram, etc.) |
| New photo | Upload a JPG into `assets/` named `wangshu-xiang-<what>.jpg`, then reference it (`press.photos`, or `person.heroImage` for the home photo). The build makes the web sizes. Use `focus: "50% 30%"` to choose which part stays in frame. |
| Teaching changes | `teaching` section. |
| Remove something | Delete the entry, or for an event just let the date pass. |

## Hard rules

1. **Never invent anything.** No made-up reviews, quotes, prizes, dates, venues, names, numbers or
   biography lines. If she didn't give it, leave the field empty `""` and ask her.
2. **Never publish her phone number.** `contact.phone` stays `""`.
3. American English spelling ("program", "color"). Keep her wording; fix only clear typos.
4. Titles of works as `"Composer — Work"` with an em dash, e.g. `"Elgar — Cello Concerto in E minor, Op. 85"`.
5. Keep text short. This site is minimal on purpose: no exclamation marks, no sales language,
   no "world-class", no emoji.
6. Every photo needs an `alt` description (what is in the picture, for blind visitors).
7. Don't add features, sections, libraries, analytics, trackers or pop-ups unless she asks.
8. One change per commit, with a plain message: "Add concert at Merkin Hall, March 3".

## If something looks broken

Revert the last change (`git revert HEAD`, or the **Revert** button on its merged pull request).
The site returns to the previous version.
