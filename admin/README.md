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
- `VOICENOTES_DIR`: voice note transcripts, default
  `~/Obsidian/Default/daily-voicenotes`.
- `ADMIN_ORIGIN`: an extra allowed origin, for example the public admin URL
  in production.

## How it works now

- Drafts are Markdown files in `drafts/notes/`. Git ignores that folder, so
  drafts stay private.
- Publish moves the file to `src/content/notes/` and removes the private
  `sources` list. The next build shows it on the site. Commit and push as
  usual.
- Unpublish moves it back to drafts. Delete only works on drafts.
- Draft with Claude runs `claude -p` with Opus. Claude can only read: the
  voice notes, the repo, and `convos search` and `convos show`. It can't
  write or edit files. The server checks its answer and saves it as a new
  draft. The prompt is `admin/draft-prompt.md`, plus `drafts/PRIVATE-RULES.md`
  and `admin/voice-guide.md` when they exist.

## Safety

- No login. It is meant for this computer only.
- Every change must come from the admin page itself (Origin check), and the
  server only answers to its own host name.
- Note names are checked, so nothing outside the two notes folders is touched.

## Production idea

Run it on my home server (mac13) behind Cloudflare Access, so only I can open
it, from my phone too. Publish would then commit and push the note, and
GitHub Pages deploys the site. That part is not built yet.
