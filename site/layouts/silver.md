# SILVER: a cool editorial portfolio

Build: `node site/build.js --theme silver` (or set `theme: "silver"` in content.js).
Files: `site/layouts/silver.js` (pages), `site/layouts/silver.client.js` (opens a linked work),
`site/themes/silver.css`.

## The idea
A gallery portfolio in cool greys: photographs first, placed large and off-centre on a twelve-column grid,
few words, and the musician's programmes as index tables.

- **Type.** One family, Archivo, at two widths. Expanded for the name, the years and page titles; normal
  width for reading; small spaced capitals for labels. The name is sized so its longest word fills its
  column, whatever its length.
- **Colour.** Three cool stocks: *fog* (light grey), *concrete* (mid grey) and *slate* (deep ink-blue),
  with graphite ink. No warm tints. Stocks hand over through a short tonal ramp and carry a fine inline
  grain (an SVG noise tile in the stylesheet; no file, no request). All text passes WCAG AA.
  `palette: "photo"` recolours fog, concrete and their inks; slate stays fixed. `accent` replaces the
  slate-blue used for the recording mark and focus on light stocks.
- **Photographic system.** Portraits (`person.heroImage`, `about.photo`) keep their natural colour and
  hard edges. Stage photographs are printed as duotones, slate in the shadows and silver in the lights,
  so pictures taken in different halls and lights read as one series. This is done in CSS; the files are
  not changed. Stage photographs are the entries of `press.photos` that are not the home or biography
  picture: the first is used on Home, the second on Programmes, the third on Biography and Teaching.
  Add `focus: "x% y%"` to choose the crop, or `band: false` to keep one out.
- **Programmes as index tables.** Every entry of `performance.programs` and every `group` of
  `performance.media` is a table: position, composer, work. A row with a recording carries a small
  triangle and opens to its player (a light YouTube thumbnail; the player loads only when pressed).
  Matching of recordings to listed works, years and undated sets follow the same rules as the
  `programme` theme (see `programme.md`, "Where the programmes come from").
- **The Bach strip.** If two or more works are written as `Bach — Cello Suite No. N`, a strip of six
  cells, I to VI, marks the suites found, with the year, and links to their rows. Computed from the
  content; hidden with fewer than two.

- **Icons, few words.** Controls are fine-line icons drawn inline (no icon font, no file): the phone
  menu (two lines, a cross when open), arrows for "go on", a plus / minus for folds, a download arrow,
  mail and back-to-top in the footer. Every icon-only control keeps its word as its accessible name and
  a 44px touch area. Headings that only repeat what the page shows ("Programmes" above the year, "More
  programmes", the home "Biography" and projects labels) are kept for screen readers and not printed.
  The Bach strip is labelled with the composer's name as written in the content.

## Pages
- **Home**: the name and the portrait; `person.statement` if there is one; upcoming `events`; the most
  recent year's programmes on slate; a stage photograph beside the Bach strip and the index of other
  programmes; two sentences of biography; `projects`.
- **Programmes** (the recordings page; a `labels.recordings` of your own replaces the name): a contents
  list, then every programme by year, newest first; self-hosted tracks, albums and `repertoire` if present.
- **Biography**: the portrait and the short text; the full text opens from its tab (the copy button
  copies whichever is shown); reviews, credentials as a table, press photos, downloads.
- **Teaching**: intro, the offers as a table, and "Lectures": every entry of `projects` whose title or
  description contains the word "lecture".
- **Contact**: the kit's contact block, booking and lesson links.

A page or section with no content is left out.

## Optional fields this theme reads
None are required.

| Field | On | Used for |
| --- | --- | --- |
| `year` | a programme | its place in the index (default: the year in the title) |
| `forces`, `duration` | a programme | the label at the right of the table head |
| `description` | a programme | a note under the table, printed as written |
| `group` | a media item | which programme the recording belongs to |
| `focus`, `band` | a `press.photos` entry | crop point of the duotone plate; `band: false` leaves it out |
| `about.photoAlt`, `press.photos[].alt` | | alt text (default: the name) |

## Notes and limits
- With one programme and no recordings the home page is the name, the portrait and one table.
- The duotone uses CSS blend modes; a very old browser shows the photograph in grey instead.
- Chinese falls back to the system's sans-serif (PingFang / Noto Sans CJK).
