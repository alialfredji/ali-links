# ali.alfredji.com

My personal site. Who I am, what I build, and short notes on what I learn along the way.

It is a static Astro site. GitHub Pages builds and publishes it from `main`.

## Run it

You need Node.js 24 and pnpm 10.

```sh
pnpm install
pnpm dev        # local site at http://localhost:4321
pnpm validate   # format, type checks, tests and a full build
```

Run `pnpm validate` before you push.

## Where things live

- **Notes**: one Markdown file each in `src/content/notes/`. The file name is the URL. A note with `kind: story` and a `project` is the story behind a project and shows on that project's page.
- **Drafts**: `drafts/notes/`. Git ignores this folder, so drafts never reach GitHub. Run `SHOW_DRAFTS=1 pnpm dev` to see them on the site.
- **Projects**: `src/data/showcase.ts`. Add a row, or add the topic `showcase` to a public repo on GitHub. `pnpm sync` (and the nightly build) pulls releases, stars and dates into `src/data/live.json`.
- **Words on the pages**: `src/versions/content.ts` and `src/versions/about.ts`.
- **On/off switches**: `src/data/features.ts`. Flip a value and rebuild. A page that is off is not on the live site. `pnpm dev` still shows it with a Hidden label, and so does a build with `SHOW_HIDDEN=1`.
- **Look**: `src/styles/tokens.css` and `DESIGN.md`.

## Admin

`pnpm admin` starts a small local app for writing and publishing notes. See `admin/README.md`.

## What the build makes

- `/rss.xml`: everything new on the site. Notes, new projects, releases and essays.
- `/og/...png`: a share image for every note, project and main page, made at build time.
- `/404.html`, `/sitemap-index.xml`, `/robots.txt` and `/llms.txt`.

## Analytics

Cloudflare Web Analytics. No cookies. The build reads the site token from `PUBLIC_CF_ANALYTICS_TOKEN`. Without it, the site has no analytics at all.

## Docs

- [Original starter notes](docs/astro-brand-starter.md): languages, SEO, deployment setup.
- [Images](docs/images.md)
- [Design](DESIGN.md)
- [Decisions](docs/decisions/README.md)
