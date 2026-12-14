# Design brief: for every new version of this site

Use this when starting a new design run, by a designer, Claude or Claude Fable. It holds the taste, the
rules and the technical frame, so a new version starts where the last one ended.

---

## 1. The standard

**Top-tier, minimal, humble. The work is art, not merchandise, and the character stands out.**

The reference for this standard is the practice of glass artist Toshio Iezumi (家住利男). Take the
*principles*, never the look:

- **Form first, then surface.** Get the structure exact (grid, spacing, hierarchy) before any effect.
  An effect is a final polish, never the idea.
- **Few works, full presence.** One work at a time, given room, as an object, not a product tile.
- **Plain labels.** A catalogue code, a title, factual lines (year, forces, duration, place). No adjectives.
- **The viewer completes it.** Anything that moves responds to the visitor (scroll, pointer, the
  music itself), subtly. Nothing performs on its own.
- **Complete with little.** One recording and no concerts must still feel like a considered exhibition.

## 2. What has been rejected (don't repeat)

- Anything "soft and AI": flourishes, ornaments, gold rules, decorative drop caps, template card grids,
  glowing particles, gradient blobs, hype copy.
- **Numbers and stats** ("15 years", "200 students", counters): never, in any version.
- Long storytelling on the home page. Identity first (photo, name, instrument, the sound), story later.
- Sales language. The site is for presenters, students and listeners, not for "converting".

### Why the first seven versions still felt "a bit generic" (fix these next time)

1. **Placeholder material.** They were all designed around an invented person, grey silhouettes and a
   synthesized track. Design the next version around the musician's *real* photos, recording and words.
2. **One shared skeleton.** Name left, menu right, five pages, page title, sections, footer: same in
   every version, so they read as skins. A version may break it (e.g. the index *is* the site).
3. **Default typefaces.** Good but common choices. Consider one drawn element: the name in the
   musician's handwriting, or a wordmark made for them.
4. **Anonymous wording.** "Biography", "Read biography →" are correct but faceless. Find the person's
   own voice for labels, while staying sparse.
5. **No personal artefact.** Add one thing no template could have: a scanned page of their annotated
   score, the sound of their room, a photograph of their hands or their instrument's wood.

### What strong real musician sites get right (studied Dec 2026)

Two reference sites (a pianist and a cellist, both on an ordinary site builder) showed that identity
beats layout:
- The pianist's home page is **one photograph and nothing else**: he sits on the floor before the
  piano, hands pressed together. Pose, room and instrument do all the talking.
- **One colour world drawn from the photo** (slate blue-grey and navy) carries every page.
- The About page opens with **a single thesis sentence**, then one paragraph, then facts.
- **Menu sections mirror the practice**: Solo, Collaboration, Projects, not "Recordings".
  Projects carry date ranges, so the site shows a living practice.
- The cellist's site is plainer but has **a voice**: first person and warm, with her name as a title card.
- Don't repeat their leftovers: empty shop icons, builder placeholder messages, ad-like page titles.

The kit supports all of this in every version: `palette: "photo"`, `person.statement`, `labels`,
`projects` and `person.wordmark`. **Use them in every new version**, and design with the real photo.

### What the cellist run taught (Dec 2026, Wangshu Xiang, chose `silver`)

Feedback in the order it came, and what fixed it:

1. **"All white, flat, no depth"** → registers of colour taken from her own photographs (backdrop charcoal,
   cello wood, hall light), sections handing over through tone, a fine grain.
2. **"Colour balance, comfort, fluency"** → no hard block jumps; one dark family; dimmer warm or cool paper;
   ink never pure black on pure white.
3. **"A bit wifey"** → go cooler and more confident: cool greys, slate, blue-black; less cream, amber and italics.
4. **"Not like OMT, not a generic portfolio"** → avoid ambient/generative signals (drifting light, glowing
   dots); find a structure from the profession itself (a concert evening: I, interval, II; house lights;
   a program on a stand) instead of hero → bio → list → contact.
5. **"Icons, not dumb words; say less"** → menu, fold, follow, download, mail as fine-line icons with
   hidden labels; drop labels that state the obvious; compact phone pages.
6. **"Hero: no need to do too much"** → the portrait as it is: no cones, grading or entrance animation.
7. **"Fonts less mainstream"** → Syne (silver), Italiana (nocturne); avoid Bodoni / Playfair / Garamond defaults
   for the name.
8. **"Words and line cutting"** → glue short display strings (Op./No./J.S./trailing years), balanced
   headings, `text-wrap: pretty`, ~66 characters per line; `npm run audit:text` checks it.
9. Photo framing matters: crop group shots toward the musician (the conductor-back photo was zoomed 20% to her).

## 3. What the profession needs (every version)

| Page | Must have |
|---|---|
| Home | Name, instrument, a way into the sound; next concert if any |
| Biography | Full and Short bio, **Copy text** button, "Updated" date, downloads, press photos with credits |
| Recordings / Works | Self-hosted listening (`performance.listen`), video/audio embeds, albums |
| Teaching | Lessons, approach, questions, how to start |
| Contact | Email, management by region, press contact |

English first. The optional Chinese version must keep working.

## 4. Technical frame (non-negotiable)

- A version is a plug-in: `site/layouts/<name>.js` (+ `.client.js`) and `site/themes/<name>.css`.
  Start with `npm run new-theme -- <name>` (or `--from <existing>`). Don't edit the shared engine
  (`render.js`, `build.js`, `client.js`, `base.css`) or `content.js` in a design run.
- Content comes only from `content.js`. Never invent works, venues, reviews or quotes. New optional
  fields must have fallbacks and be documented in `site/layouts/<name>.md`.
- Fonts only from installed `@fontsource` packages, at most 2 families. No outside requests: no CDNs,
  no remote fonts, no trackers. YouTube, Vimeo and SoundCloud embeds are the only exception.
- Everything readable without JavaScript. Audio never autoplays and has keyboard controls plus a
  native fallback. Respect `prefers-reduced-motion`. Animation runs only while visible.
- Support the identity fields: `H.nameMark()` for the name (pass `true` on dark backgrounds),
  `H.statementHtml()`, `H.projectList()`, `H.L()` for every section name (so `labels` work), and
  only the shared colour variables (`--bg`, `--ink`, `--muted`, `--line`, `--accent`…), so
  `palette: "photo"` can recolour the version.
- **Gate:** `npm run audit -- --theme <name>` must pass: every page, desktop and phone, with your
  content, the one-work version, the Chinese version and the identity version.

## 5. Process for a design run

1. Read `content.js`, `site/render.js` (plug-in section), `site/layouts/_starter.js` and one finished
   plug-in theme (`score` or `resonance`).
2. Write the idea in two sentences in `site/layouts/<name>.md` before building.
3. Build, screenshot every page (`npm run audit -- --theme <name> --shots` saves them in
   `.audit/shots/`), and review as a demanding art director. At least two revision passes.
4. Run the audit until it passes, including the "few" variant.
5. Report: the idea, what's distinctive per page, optional fields, audit result, known limits.

### Prompt template (paste into Claude / Fable)

> Build a new version of the musician website kit in this folder, called `<name>`.
> Direction: `<two or three sentences: the idea, the feeling, one format that breaks convention>`.
> Read docs/DESIGN-BRIEF.md first and follow it exactly: the standard, the rejected list, the page
> needs, the technical frame and the process. Create the theme with `npm run new-theme -- <name>`,
> edit only that theme's files, and finish only when `npm run audit -- --theme <name>` passes.
> Report back with screenshots from `.audit/shots/`.

---

## Versions so far

See `docs/THEMES.md`.
