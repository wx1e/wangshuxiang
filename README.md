# Musician Site Kit

A finished website for classical musicians and music teachers. **You only edit `content.js` and
drop photos into `assets/`.** The kit turns that into a fast, complete website and publishes it.

What you get, with no extra work:

- Real pages that search engines and **link previews** (iMessage, WhatsApp, email, LinkedIn) can read:
  each page has its own title, description and preview photo.
- English by default. An optional Chinese version (`/zh/`) can be switched on later. See "Adding Chinese".
- Concert listings Google can show as events, a sitemap, and a page for broken links (404).
- Photos resized automatically for phones (WebP format), with no layout jumps while loading.
- Fonts hosted with the site: nothing loads from Google or other outside services.
- A safety check: **a mistake in `content.js` never breaks the live site**. The build stops, says which
  line is wrong, and the last good version stays online.
- Past concerts disappear by themselves (the site rebuilds daily).

---

## Pick a look

| Theme | Feel | Best for |
|---|---|---|
| `artist` | Multi-page, identity-first: full-screen photo, Bodoni type, monochrome | Classical performers: soloists, chamber musicians, singers |
| `studio` | One page, light, editorial, arched portrait | Teaching-first musicians |
| `stage`  | One page, dark, full-screen photo, bold type | Performance-first, contemporary |
| `recital` | One page, ivory paper, classic serif, programme-style | Traditional classical feel |
| `lamina` | Multi-page, the most humble: each work is an object on its own plate with a museum label and catalogue code (R.2501). Strict grid, one typeface, paper and glass-green; thin laminated sheets behind each plate show their edges as you scroll. Looks complete with a single work | Artists with few works who want the work itself to speak |
| `score` | Multi-page, contemporary: the site as manuscript paper and concert programme. One barline down every page, section names in the margin, a single red performance marking per page, recordings numbered as movements, Biography prints as a one-page programme insert | Classical performers who want a modern, editorial identity |
| `resonance` | Multi-page, listen-first: a dark listening room. The home page is the music: press play and a hairline "string" moves with the actual sound. Pages are quiet rooms | Performers whose sound is the identity. Needs a self-hosted recording (`performance.listen`) |
| `silver` | Multi-page, cool editorial gallery: fog and concrete greys, one slate register, her name in wide Syne capitals, programs as numbered index tables, concert photos as cool duotones beside natural-colour portraits. Icons instead of UI words | Performers with recital programs who want a contemporary, confident look (chosen for Wangshu Xiang, Dec 2026) |
| `nocturne` | Multi-page, cinematic night: blue-black ground with fine grain, Italiana title card, the home page as a concert evening (I, interval photo, II), works open under "house lights" | Performers with recorded recital programs who want atmosphere |
| `programme` | Multi-page, warm concert-programme book: charcoal cover, wood-brown programs, a Bach suite row from the data | A warm, traditional printed-programme feel |
| `annotations` | Multi-page, annotated edition: bio with margin notes, videos as numbered figures, Talks | Scholar-performers who lecture |

Set it in `content.js`: `theme: "lamina"` (the default). How each version measures up, and when to use it: `docs/THEMES.md`.
Design notes per version: `site/layouts/<name>.md`. To try another look without changing anything:
`npm run build -- --theme stage`, then `npm start`.

### Pages of the multi-page versions (all except studio, stage, recital)

| Page | What's on it |
|---|---|
| Home | Name and instrument, a way into the work (photo, recording or player, depending on the version), short bio, upcoming concerts |
| Biography | Full / Short switch, **Copy text** button, "Updated" date, downloadable bios, reviews, press photos with credits and high-res downloads |
| Recordings (Works in lamina) | Your own recordings, video and audio (YouTube / Vimeo / SoundCloud links), albums |
| Teaching | Lessons, approach, questions, student quotes |
| Contact | Management by region (if any), general email, press email, social links |

A page with no content disappears from the menu. Each page has its own address, so you can send a
presenter straight to `yoursite.com/biography`.

---

## First-time setup (once, about 15 minutes)

You need a free [GitHub](https://github.com) account. To preview on your own computer you also
need [Node.js](https://nodejs.org) (the LTS version).

1. **Put the kit on GitHub.** Create a new repository and upload this folder's contents, everything
   except `node_modules` and `dist`. Or push it with Git.
2. **Turn on publishing.** In the repository, go to **Settings → Pages → Build and deployment → Source**
   and choose **GitHub Actions**.
3. That's it. Every change you push is checked, built and published within about a minute.
   Watch it under the **Actions** tab: green ✓ means it's live, red ✖ means `content.js` needs a fix.
   Click into the run and it says exactly what and where.

**Custom domain (optional):** buy the domain, then create a file called `CNAME` containing just the
domain (e.g. `lenamoreau.com`). Rename `CNAME.example` if you like. Point the domain's DNS at
GitHub Pages ([GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site)),
and set `meta.siteUrl` in `content.js` to `"https://lenamoreau.com"`.

---

## Everyday editing

**Easiest (no installation):** open `content.js` on github.com, click the pencil ✎, edit, then
**Commit changes**. The site updates itself. Add photos with **Add file → Upload files** into `assets/`.

**On your computer:**

```
npm install          # once
npm run check        # finds mistakes in content.js
npm start            # builds and opens a preview at http://localhost:8080
npm run audit        # full quality check of every version (see "Quality checks")
```

Then push to GitHub to publish.

### Filling it in with Claude

Collect the materials with `materials/INTAKE.md` (résumé, bios, photos, links), then:

> Here are the résumé, bios and intake sheet. Fill in `content.js` from this kit.
> Rules: short bio ~100 words and full bio ~300 words, third person; title = just the instrument;
> keep the exact structure and keys;
> write plain English strings; leave anything unknown empty. Don't invent concerts, venues, awards, reviews or quotes.

---

## What goes where in `content.js`

| Setting | What to write | Tip |
|---|---|---|
| `theme`, `languages` | Look, and `["en"]` (default) | See "Adding Chinese" below for a second language |
| `meta.siteUrl` | `"https://yoursite.com"` | Optional on GitHub Pages (filled in automatically). Needed for a custom domain |
| `person` | Name, title, photos, `heroFocus`, `heroCredit` | Artist theme: title = just the instrument ("Pianist") |
| `about.bio` / `bioLong` | Short (~100 words) and full (~300 words) bio | Blank line = new paragraph |
| `about.bioUpdated` | `"2026-12"` | Shown under the bio. Presenters check it |
| `about.downloads` | Bio PDFs, e.g. `assets/bio-300.pdf` | A missing file just hides its link |
| `events` | `date`, `time`, `city`, `venue`, `title`, `with`, `works`, `link` | Past dates disappear. Artist theme shows the next one on the home photo |
| `performance.media` | YouTube, Vimeo or SoundCloud links; titles as `"Composer — Work"`; optional `group`, `featured: true` | Empty link = "paste link here" box. Over 8 grouped videos fold into a compact list of titles (`videoLayout: "grid"` keeps thumbnails) |
| `person.statement` | One sentence of thesis, in their own voice | Shown large on the home page (every version). A stance, not a credential |
| `person.wordmark` / `wordmarkLight` | The name as an image (handwriting, drawn mark) | Replaces the typed name in the hero; on dark photos the light version is used, or the dark one is inverted |
| `labels` | Your own section names, e.g. `{ recordings: "Solo", projects: "Collaboration", biography: "About" }` | Name the menu after the musician's practice. Unknown names give a warning |
| `projects` | Ongoing / future work: `title`, `dates`, `with`, `description`, `link`, `until`, `featured` | Residencies, albums, collaborations. `until: "2027-05"` hides it afterwards. Over 4: mark 2–3 `featured: true`, the rest fold away |
| `palette` | `"photo"` or empty | Takes the site's colours from the home photograph, keeping all text readable. Colourless photos keep the theme's colours |
| `performance.listen` | Self-hosted MP3: `{ title, file, duration, note }` | Used by `resonance` (home player) and `score` (Recordings). Your own recording or one you have rights to, under ~5 MB. The included track is a synthesized placeholder |
| `recordings` | Title, label · year, square cover, link | |
| `press` | Reviews (with source) + photos (with photographer credit) | Real reviews only |
| `teaching` | Lessons, approach, questions, trial note | |
| `testimonials` | Student / parent quotes | With permission |
| `contact` | Email, `management` (one per region), `pressEmail`, socials | `formEndpoint` (Formspree) shows a form instead |
| `repertoire`, `performance.programs` | `"Composer — Work"` lines | Used by the one-page themes |

All text is plain English in quotes: `"Pianist"`.

### Adding Chinese (optional)

Set `languages: ["en", "zh"]`, then write `{ en: "Pianist", zh: "鋼琴家" }` wherever you want a
translation. Anything left in plain English stays English on the Chinese pages. The site then gets
`/zh/` pages, a language switch in the menu, and Google is told the two versions belong together.

## Identity first

What makes a musician's site feel like a person rather than a template (learned from studying
strong real examples) is never the layout. It's four things the kit now supports in every version:

1. **One photograph with character** as the home page: pose, gesture, place, the instrument in the scene.
2. **A colour world taken from that photograph** (`palette: "photo"`).
3. **A thesis, not a CV** (`person.statement`), in the person's own voice.
4. **A menu named after their practice** (`labels`), plus **projects** that show a living practice,
   not just a concert calendar.

Optional fifth: one thing only they have, like a handwritten name (`person.wordmark`).
`materials/INTAKE.md` collects all of this first.

## Photos

Use normal full-size JPG or PNG files. The build makes the small and fast versions itself.

- **Home photo** (`hero.jpg`): landscape, at least 2400 px wide, with calm or darker space bottom-left
  for the name. Use `heroFocus` (e.g. `"70% 30%"`) to choose what stays visible when it's cropped.
- **Biography portrait** (`about.jpg`) and **press photos**: vertical (4:5).
- **Album covers**: square.
- Budget for a real photo shoot, and ask the photographer for web-use rights and their credit line.
  **The photography is the design.**

---

## Files

```
content.js              ← all your text, links and settings
assets/                 ← your photos, PDFs (the placeholders say what to replace)
materials/INTAKE.md     ← checklist for collecting materials
CNAME.example           ← rename to CNAME for a custom domain

site/                   ← the engine (no need to touch)
  build.js              checks content.js, makes pages, images, fonts, sitemap, share image
  audit.js              quality check of every version (npm run audit)
  new-theme.js          starts a new version (npm run new-theme -- <name>)
  render.js             page layouts
  client.js             menu, bio switch, copy button (the site works without it)
  serve.js              local preview
  themes/               base + one stylesheet per theme
  layouts/              page structures for lamina / score / resonance, the _starter for new ones,
                        small scripts and design notes
docs/
  DESIGN-BRIEF.md       the standard, the rejected list and the prompt for future design runs
  THEMES.md             every version, how it measures up, when to use it
.github/workflows/      ← publishing: on every push, and daily
dist/                   ← the finished website (made by the build, not uploaded)
```

## Quality checks

`npm run audit` builds every version four ways (your content, a one-work-only version, with Chinese
switched on, and an "identity" version with a statement, wordmark, renamed sections and a palette
taken from a colourful photo), opens every page on desktop and phone, and checks: errors, requests to outside
sites, sideways scrolling, broken images, accessibility (axe-core, WCAG 2 A/AA), content without
JavaScript, and the title, description and share image that link previews use. Add `--theme lamina`
to check one version, `--shots` to save screenshots in `.audit/shots/`. The first time, install the
browser it uses: `npx playwright-core install chromium`.

Passed before release:

- `npm run audit`: every version, all four content variants, every page.
- Every page of every theme (English, and with the optional Chinese version), on desktop and phone: no errors, no
  sideways scrolling, 0 accessibility violations (axe-core, WCAG 2 A/AA). Keyboard focus stays in the open phone menu.
- Audio players (score, resonance): nothing autoplays; play, pause and seeking work with the keyboard (arrows jump 5 s);
  the position is read out as time; a native player shows when JavaScript is off; animation stops when paused,
  hidden, or when the visitor prefers reduced motion.
- Link previews: real title, description and 1200×630 image on every page.
- Works with JavaScript turned off.
- Slow phone connection: first text in about 0.75 s, home page about 140 KB, no outside requests.

After adding real photos, check that the name on the home photo is easy to read. If it isn't, choose
a photo with a calmer lower-left area or adjust `heroFocus`.

## Final run (going live)

When the musician's details have arrived:

1. `npm run ready` lists what is still missing, in two groups. **Must fix** (the site would be wrong without it):
   site address, photo credits and usage rights, an OK to show the email, a link for every video.
   **Recommended**: her one-line statement, social links, upcoming concerts, how lessons are booked, CNAME.
   The two confirmations live in `content.js` under `launch: { emailPublicOk: true, photoRightsOk: true }`;
   set them only once she has said yes.
2. Fill those in `content.js` (and copy `CNAME.example` to `CNAME` with the domain).
3. `npm run final`: readiness, content check, the full audit of the chosen theme, the line-break and reading
   checks (`npm run audit:text`), then the build. It stops at the first problem and says what it is.
4. Push to GitHub: the site publishes itself (see First-time setup).

`npm run audit:text` on its own reports lines that end on one stranded word, and the size, line spacing and
line length of running text on phone and desktop. Short display strings (titles, credits) are glued
automatically ("Op. 129", "No. 5", "J.S. Bach", a trailing year never stand alone); bios are left as written.

## New versions in the future

The system is set up for more design runs:

1. `npm run new-theme -- <name>` creates a working version from the starter (it passes the audit
   before any design work), or `--from lamina` to branch from an existing one.
2. `docs/DESIGN-BRIEF.md` holds the standard, everything already rejected, what the profession needs,
   the technical rules, and a prompt to paste into Claude or Claude Fable.
3. `npm run audit -- --theme <name> --shots` is the gate. A version is done when it passes.

### How a plug-in theme works (for developers)

A theme can bring its own page structure: `site/layouts/<name>.js` exports `render(S, o, H)` and returns
`{ title, topbar, main, footer, pages }`, optionally with `fonts` and `colors`. Add
`site/themes/<name>.css` and, if needed, `site/layouts/<name>.client.js`. `H` holds every shared helper
and piece of data (see the plug-in section in `site/render.js`). Build a theme on its own with
`node site/build.js --theme <name> --out dist-<name>`, then preview it with `DIST=dist-<name> node site/serve.js`.

## Upkeep

- **When something changes:** edit `content.js` (new concert, new recording, new review).
- **Each season:** refresh the bios and their `bioUpdated` date.
- **Yearly:** renew the domain, refresh photos.
