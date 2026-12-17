# ali-links

My personal link page, live at https://ali.alfredji.com.

- One page with my profile, socials, newsletter and studio links.
- Built with Astro as static HTML, no client framework.
- Fork it if you want a simple, fast link page of your own.

## Quick start

Needs Node.js 24 and pnpm 10.

```sh
pnpm install
pnpm dev
```

Run all local checks before pushing:

```sh
pnpm validate
```

## Usage

- Profile, links and socials: `src/config/profile.ts`.
- Site title, description and hostname: `src/config/site.ts`.
- Colors, type and spacing: `src/styles/tokens.css`.
- Images go in `src/assets/` and render through `ResponsiveImage.astro`.

| Command         | Purpose                         |
| --------------- | ------------------------------- |
| `pnpm dev`      | Start local development         |
| `pnpm check`    | Type-check Astro and TypeScript |
| `pnpm test`     | Run unit tests                  |
| `pnpm build`    | Build production output         |
| `pnpm format`   | Format supported files          |
| `pnpm validate` | Run all required local checks   |

## Deploy

The GitHub Pages workflow in `.github/workflows/pages.yml` builds `dist/` on every push to `main`.

## Docs

- [Original starter notes](docs/astro-brand-starter.md): languages, SEO, deployment setup.
- [Images](docs/images.md)
- [Design](DESIGN.md)
- [Decisions](docs/decisions/README.md)
