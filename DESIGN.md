# Design

Uses base-design, Ali's own design system (`~/.agents/skills/base-design`, repo `alialfredji/base-design`).
`src/styles/tokens.css` is a copy of its tokens; change tokens before component values.

Decisions:

1. Layout: a left column with the portrait and the menu (sticky on desktop), content on the right. On a phone the menu wraps into short rows under the name.
2. Menu: Home, About, Projects, Notes, Log, Work with me, Shop, Tools I use. Pages behind a switch in `src/data/features.ts` drop out of the menu when off.
3. Headlines are two-tone: a muted lead phrase, then ink.
4. Lists are open rows split by hairlines (`src/versions/v1/List.astro`, `Item.astro`).
5. Primary action: "Subscribe to Modern Builder" (ink button, opens the newsletter form inline).
6. Theme follows the system setting, with a small toggle to override it.
7. Portrait: B&W, large on Home and About (4:5 on desktop), a small avatar on reading pages.
