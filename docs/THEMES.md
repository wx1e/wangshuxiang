# The versions

Switch with one line in `content.js`: `theme: "<name>"`. All share the same content, photos and engine.
Design notes for plug-in themes are in `site/layouts/<name>.md`.

Measured against the standard in `DESIGN-BRIEF.md` (minimal, humble, the work as art, character first):

| Theme | Pages | Idea | Fits the standard? | Best for |
|---|---|---|---|---|
| `lamina` | Home, Biography, Works, Teaching, Contact | Each work is an object on its own plate with a museum label and catalogue code (R.2501, L.01…). Strict 12-column grid; a single optical idea: thin laminated sheets behind each plate show their edges as you scroll or move. One family (Hanken Grotesk), paper and one glass-green | **Closest.** Complete with one work | Artists with few works who want the work, not the career, to speak |
| `resonance` | Home, Biography, Recordings, Teaching, Contact | Listen-first dark room. Home is the music: a hairline string moves with the actual sound | Close; depends on a strong recording | Performers whose sound is the identity |
| `score` | Home, Biography, Recordings, Teaching, Contact | Manuscript paper and concert programme: barline, margin labels, one performance marking per page, Biography prints as a programme insert | Refined, but shows a lot at once | Performers with a full concert life |
| `artist` | Home, Biography, Recordings, Teaching, Contact | Full-screen photograph, large Bodoni name, monochrome | Strong identity, less humble | Soloists with strong photography |
| `studio` | One page | Light, editorial; teaching-first | Commercial by design | Teachers building a studio |
| `stage` | One page | Dark, bold type | Commercial by design | Contemporary performers |
| `recital` | One page | Ivory, classic serif, programme style | Traditional | A traditional classical feel |
| `programme` | Home, Biography, Programmes, Teaching, Contact | The site as a season book: every programme is a printed programme page (title, forces, order of works), a work opens to its recording. One device, the spread (two pages and a gutter). One family (EB Garamond), paper and ink | Close; needs programmes or grouped videos to be itself | Performers whose year is organised in programmes |
| `annotations` | Home, Biography, Recordings, Teaching, Contact | A lecture handout / annotated score: one text column of the musician's own words; projects the text mentions become numbered margin notes, recordings become numbered figures ("Fig. 3"), lectures are listed as Talks. Old Standard TT with Instrument Sans for the notes | Close; typography leads, the photo is a modest plate | Performers who also lecture or write, with documented repertoire |
| `silver` | Home, Biography, Programmes, Teaching, Contact | Cool editorial portfolio: large photographs off-centre on a twelve-column grid, programmes as index tables. Archivo at two widths; fog, concrete and slate; portraits in colour, stage photographs as cool duotones | Cooler and more assertive than `programme`; still few words | Performers with strong photographs who want a contemporary, gallery feel |
| `nocturne` | Home, Biography, Music, Teaching, Contact | An evening in a hall at night. Home follows the concert: title card, first half, an interval (a photograph held edge to edge), second half, then the rest and the address as encore, marked only by the roman numerals of a printed programme. A vertical stage edge with the works set like a part on a stand; fixed theatre light with edges; opening a work turns the house lights down and puts it in a beam. Photographs without frames on a blue-black ground with fine grain. Bodoni Moda with Instrument Sans | Close; visual first, depends on good photographs and programmes | Concert performers with strong photographs and recorded programmes |

Built with Claude Fable: `score`, `resonance`, `lamina`, `programme`, `annotations`, `silver`, `nocturne`. Every theme supports the identity fields
(statement, wordmark, own section names, projects, palette from the photo) and passes `npm run audit`
(your content, the one-work version, the Chinese version and the identity version; desktop and phone).

## Adding a version

1. `npm run new-theme -- <name>` (or `--from lamina` to branch from an existing one).
2. Follow `docs/DESIGN-BRIEF.md`; the prompt template there works for Claude or Fable.
3. `npm run audit -- --theme <name> --shots` until it passes; review the screenshots in `.audit/shots/`.
4. Add a row to this table.
