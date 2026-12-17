/**
 * The projects Ali chooses to show. Order here is the order on the site.
 *
 * To add a project: add a row here, or add the topic `showcase` to a public
 * repo on GitHub. `pnpm sync` (and the nightly build) pulls the latest
 * release, last update and stars for every row into `live.json`.
 */
export type ProjectKind =
  'Mac app' | 'CLI' | 'Web' | 'Raycast extension' | 'Library' | 'Plugin';

export interface ShowcaseProject {
  slug: string;
  name: string;
  kind: ProjectKind;
  /** One plain sentence: what it does for the person using it. */
  line: string;
  /** Why Ali made it, in his words. Optional. */
  why?: string;
  repo?: string;
  url?: string;
  install?: string;
  essay?: string;
  /** Soft case colour token name from tokens.css (sand, sage, sky, blush, lilac). */
  tone: 'sand' | 'sage' | 'sky' | 'blush' | 'lilac';
}

export const showcase: readonly ShowcaseProject[] = [
  {
    slug: 'lidrun',
    name: 'Lidrun',
    kind: 'Mac app',
    line: 'Keeps Claude Code and Codex running when you close your MacBook lid.',
    why: 'I kept coming back to dead agent sessions every time I closed the lid. So I built the fix and shipped it.',
    repo: 'alialfredji/lidrun',
    url: 'https://zayl.dev/lidrun/',
    tone: 'sky',
  },
  {
    slug: 'convos',
    name: 'convos',
    kind: 'CLI',
    line: 'Search and resume your AI coding conversations, whichever tool you had them in.',
    why: 'I lose good ideas in old chats. Now one command finds them.',
    repo: 'alialfredji/convos',
    install: 'brew install alialfredji/tap/convos',
    tone: 'sand',
  },
  {
    slug: 'focused-break',
    name: 'Focused Break',
    kind: 'Mac app',
    line: 'A focus timer that puts your break on the screen, so you actually take it.',
    why: 'I kept skipping my breaks. So I built something harder to ignore.',
    repo: 'alialfredji/focused-break',
    essay: 'https://alialf.substack.com/p/i-kept-skipping-my-breaks-so-i-built',
    tone: 'sage',
  },
  {
    slug: 'tools',
    name: 'Tools',
    kind: 'Web',
    line: 'Small browser tools I needed, each one a single HTML file.',
    repo: 'alialfredji/tools',
    url: 'https://zayl.dev/tools/',
    tone: 'lilac',
  },
  {
    slug: 'focus-veil',
    name: 'Focus Veil',
    kind: 'Mac app',
    line: 'Blurs everything on your screen except the window you are working in.',
    repo: 'alialfredji/focus-veil',
    tone: 'blush',
  },
  {
    slug: 'voicenotes-controls',
    name: 'Voicenotes Controls',
    kind: 'Raycast extension',
    line: 'Start, save and cancel Voicenotes recordings from Raycast.',
    repo: 'alialfredji/voicenotes-controls',
    tone: 'sand',
  },
  {
    slug: 'substack-api',
    name: 'substack-api',
    kind: 'Library',
    line: "A typed client for Substack's public data, with every route documented.",
    repo: 'alialfredji/substack-api',
    tone: 'sky',
  },
  {
    slug: 'lossless-opencode',
    name: 'lossless-opencode',
    kind: 'Plugin',
    line: 'Lets OpenCode remember long sessions without losing the details.',
    repo: 'alialfredji/lossless-opencode',
    tone: 'sage',
  },
];

/** Companies and publications, newest first. */
export interface Venture {
  name: string;
  role: string;
  years: string;
  line: string;
  url?: string;
}

export const ventures: readonly Venture[] = [
  {
    name: 'ZAYL',
    role: 'Founder',
    years: '2026 to now',
    line: 'A studio that builds the systems businesses run on. Products, internal tools, integrations, data and AI where it helps.',
    url: 'https://zayl.tech',
  },
  {
    name: 'Modern Builder',
    role: 'Writer',
    years: '2026 to now',
    line: 'My newsletter. Field notes on building software, products and a business.',
    url: 'https://alialf.substack.com',
  },
  {
    name: 'Mysocial',
    role: 'Co-founder, then engineering lead',
    years: '2015 to 2023',
    line: 'An influencer marketing platform I started with my brother. I learned to code to build it.',
    url: 'https://mysocial.io',
  },
];
