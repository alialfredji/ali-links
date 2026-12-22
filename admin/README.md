# Notes admin

A small local app to write, edit and publish notes for the site. It can also
ask Claude to draft a note from my voice notes and AI coding sessions.

## Run it

```sh
pnpm admin
```

Then open http://127.0.0.1:4401/ (it works on a phone screen too).

It needs Node 24. Draft with Claude also needs the `claude` and `convos`
commands on this computer.

## Settings

All optional, set as environment variables:

- `ADMIN_PORT`: port, default `4401`. It only listens on 127.0.0.1.
- `REPO_DIR`: the site repo, default the repo this folder sits in.
- `DRAFTS_DIR`: where drafts live, default `<repo>/drafts/notes`.
- `VOICENOTES_TOKEN`: the Voicenotes key. With it the admin pulls new voice
  notes straight from Voicenotes (at most once a minute, when you search them)
  into `<repo>/drafts/voicenotes`, which git ignores.
- `VOICENOTES_DIR`: where voice note transcripts are read, default
  `<repo>/drafts/voicenotes` with a key, else `~/Obsidian/Default/daily-voicenotes`.
- `ADMIN_ORIGIN`: an extra allowed origin, for example the public admin URL
  in production. When set, Cloudflare Access must be set too.
- `PUBLISH_BRANCH`: the branch Publish pushes to, default `main`.
- `PUBLISH_REMOTE`: default `origin`.
- `PUBLISH_CHECK`: the check run before every commit, default `pnpm check`.
  Empty skips it (tests only).
- `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, `ACCESS_EMAILS`: Cloudflare Access, for
  production. See `DEPLOY-MAC13.md`.

## How it works now

- Drafts are Markdown files in `drafts/notes/`. Git ignores that folder, so
  drafts stay private.
- **Publish** moves the note to `src/content/notes/`, removes the private
  `sources` list, then ships it:
  1. the voice check (`scripts/lint-note.mjs`: long dashes, dot separators,
     "It's not X, it's Y", keys, words from `drafts/banned-words.txt`) and my
     own linter from the social-post skill when it is on this computer (warnings
     only);
  2. `pnpm check` (front matter and types);
  3. `git commit` of that one file only;
  4. `git pull --rebase`, then `git push` to `PUBLISH_BRANCH`.
     The page shows each step, then the commit link. GitHub Pages is live about a
     minute later. If a check fails, nothing is committed and the note goes back
     to drafts.
- **Edit a published note**: open it under Published, change it, Save. Saving
  ships the edit the same way. If the checks fail, the file goes back to what
  is live and the editor keeps your text.
- **Unpublish** moves it back to drafts and ships the removal. Delete only
  works on drafts.
- **Site text** (button on the notes list): the words and on/off switches in
  the site's data files (`admin/site-files.json` lists which). Only quoted
  text and true/false values can change, never the code around them. Save
  runs `pnpm check`, commits that one file and pushes, the same way.
- The admin refuses to publish when the repo is on another branch than
  `PUBLISH_BRANCH`, so a feature branch never goes to main by accident.
- **Draft with Claude** runs `claude -p` with Opus. Claude gets no tools at
  all. The admin itself reads the voice notes and runs `convos show` for the
  sessions you picked, and pastes their text into the prompt as data. So
  Claude can't open other files, run commands or follow instructions hidden
  in a source. The server checks its answer and saves it as a new draft. The
  prompt is `admin/draft-prompt.md`, plus `drafts/PRIVATE-RULES.md` and
  `admin/voice-guide.md` when they exist.

## Safety

- Locally: no login, for this computer only.
- In production: Cloudflare Access in front, and the server checks the Access
  token on every request too.
- Every change must come from the admin page itself (Origin check), and the
  server only answers to its own host name.
- Note names are checked, so nothing outside the two notes folders is touched.
  Publishing can only commit published notes and the files in
  `site-files.json`; never `drafts/` or `.env`.
- The pre-commit hook (`.githooks/pre-commit`, turned on by `pnpm install`)
  and CI (`pnpm guard`) block drafts, PRIVATE-RULES, `.env` files and notes
  that still have `sources:`.

## Production

`DEPLOY-MAC13.md`: mac13 behind Cloudflare Access, updating itself from
`main` every 5 minutes. Live since 21 Dec 2026.
