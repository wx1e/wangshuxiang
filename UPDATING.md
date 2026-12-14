# Updating your website

Your site rebuilds itself every time `content.js` changes on GitHub. You never need to install anything.

## Easiest: ask Claude or ChatGPT

In **Claude** (Claude Code) or **ChatGPT** (Codex), connect your GitHub account once,
choose this repository, and say what you want in plain words, for example:

- "Add my concert: March 3, 2027, 7:30pm, Merkin Hall, New York. Dvořák Cello Concerto with …"
- "Add this video to the Bach group: https://youtube.com/…"
- "Replace the short bio with this text: …"
- "Add my Instagram: https://instagram.com/…"

The assistant reads `AGENTS.md` (the rules for this site) and changes only your content.
It usually proposes the change as a pull request: look it over, press **Merge**, and the site
updates in 1–2 minutes.

## Without an assistant (from your phone)

1. Open the repository on github.com → `content.js` → pencil icon.
2. Change the text between quotes. Keep the quotes and the commas.
3. **Commit changes**. Done.

New photo: **Add file → Upload files** into the `assets` folder, then mention its name in `content.js`
(or ask the assistant to do that part).

## If something goes wrong

A mistake never takes the site down: the build stops and the old version stays online.
To undo a change, open the merged pull request on GitHub and press **Revert**,
or ask the assistant: "Undo the last change to my site."
