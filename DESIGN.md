# Design

Derives from base-design v2 (`~/.agents/skills/base-design`, the significa.co look).
`src/styles/tokens.css` is a copy of its tokens; change tokens before component values.

Decisions:

1. Primary screen: one page. Portrait, two-tone name headline, socials, links.
2. Primary action: "Join my community" (ink button, opens the newsletter form inline).
3. Secondary: "not ready" links open a dialog (bottom sheet on phone).
4. Theme follows the system setting. No manual toggle.
5. Portrait: B&W, large on desktop (4:5, sticky), 160px on phone, zoomed slightly so the face reads.
