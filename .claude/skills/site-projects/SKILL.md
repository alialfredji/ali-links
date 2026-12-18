---
name: site-projects
description: Add, update or remove a project on Ali's personal website (the projects page). Use when Ali says "add <repo> to my site", "put <project> on the projects page", "update the line for <project>", "hide <repo> from the site", or works through the "New repos to consider" issue. Writes the row in src/data/showcase.ts from the repo's README and releases.
---

# Site projects

The projects page shows two kinds of rows:

1. **Hand-written rows** in `src/data/showcase.ts`. These always win.
2. **Tagged repos**: any public repo of `alialfredji` with the GitHub topic
   `showcase`. `pnpm sync` (and the nightly build) lists them in
   `src/data/live.json` under `extra`; `src/data/projects.ts` turns each one
   into a plain row from the repo description. Add a hand-written row to give
   it better words.

The nightly build also keeps one GitHub issue, "New repos to consider",
listing new public repos that are on neither list.

## Add a project

Given a repo (`alialfredji/<name>` or a URL):

1. **Check it is public.** `gh repo view alialfredji/<name> --json visibility,isFork,isArchived,description,homepageUrl,repositoryTopics,primaryLanguage`.
   Private, fork or archived: stop and tell Ali. Never add a private repo.
2. **Read the rules.** `drafts/PRIVATE-RULES.md` (private, git-ignored; copy
   in `~/dev/projects/ali-links-drafts/`) and `admin/voice-guide.md`. Never
   name things the private rules forbid. If `drafts/banned-words.txt` exists,
   none of its words may appear.
3. **Read the repo.** The README (`gh api repos/alialfredji/<name>/readme -H "Accept: application/vnd.github.raw"`),
   the latest releases (`gh release list -R alialfredji/<name> --limit 5`), and
   the homepage if there is one.
4. **Write the row** in `src/data/showcase.ts`, in the `showcase` array, where
   it fits (order on the page = order in the file; newest or most useful near
   the top). Fields:
   - `slug`: the repo name, lowercase, dashes.
   - `name`: the product name as the README writes it.
   - `kind`: one of `Mac app`, `CLI`, `Web`, `Raycast extension`, `Library`,
     `Plugin`, `Kit`.
   - `line`: one plain sentence, what it does for the person using it. No
     buzzwords, no long dashes, no "It's not X, it's Y".
   - `why` (optional): only Ali's own words (a voice note, essay or the
     README's "why"). Never invent a reason.
   - `repo`: `alialfredji/<name>`.
   - `url`: the live site or product page, if any.
   - `install`: one copy-paste install command, if the README has one.
   - `essay`: a Modern Builder essay about it, if `live.json` `writing` has one.
   - `tone`: `sand`, `sage`, `sky`, `blush` or `lilac`; differ from the rows
     next to it.
     Nothing is paid unless the README says so. Don't claim users, stars or
     numbers the repo doesn't show.
5. **Check.** `pnpm check && pnpm test`. Then read the new line once more
   against the voice rules; the note linter does not cover data files.
6. **Ship.** Default: commit on a branch and open a PR so Ali can look
   (`site: add <name> to projects`). If Ali says "ship it", commit to `main`
   and push. The pre-commit hook blocks drafts and private files either way.
7. **Tell Ali** the row you wrote and the PR or commit link.

## Faster path for Ali

Add the topic `showcase` on GitHub (repo page, the cog next to About). The
next nightly build shows it with the repo description. Ask Claude later to
write a proper row.

## Never show a repo

Add `"alialfredji/<name>"` to `src/data/projects-skip.json`. The "New repos to
consider" issue stops listing it.

## Remove a project

Delete its row in `showcase.ts` and remove the `showcase` topic on GitHub if
it has one. Check notes with `project: <slug>` (grep `src/content/notes/`)
and change or drop that line, so no note points at a missing project.
