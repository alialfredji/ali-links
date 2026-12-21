/**
 * The projects Ali chooses to show. Order here is the order on the site.
 *
 * To add a project: add a row here, or add the topic `showcase` to a public
 * repo on GitHub. `pnpm sync` (and the nightly build) pulls the latest
 * release, last update and stars for every row into `live.json`.
 */
export type ProjectKind =
  | 'Mac app'
  | 'CLI'
  | 'Web'
  | 'Raycast extension'
  | 'Library'
  | 'Plugin'
  | 'Kit';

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
    slug: 'browser-history',
    name: 'Browser History',
    kind: 'Raycast extension',
    line: 'Search every page you visited in Chrome, Arc, Brave and Safari from one Raycast list.',
    repo: 'alialfredji/browser-history-raycast',
    tone: 'lilac',
  },
  {
    slug: 'ask-claude-raycast',
    name: 'Ask Claude for Raycast',
    kind: 'Raycast extension',
    line: 'Quick AI answers and commands in Raycast, on the Claude plan you already pay for.',
    repo: 'alialfredji/ask-claude-raycast',
    tone: 'blush',
  },
  {
    slug: 'base-design',
    name: 'base-design',
    kind: 'Kit',
    line: 'The design rules my coding tools follow, so every app and site I build gets the same clean look.',
    repo: 'alialfredji/base-design',
    install:
      'git clone https://github.com/alialfredji/base-design ~/.agents/skills/base-design && ~/.agents/skills/base-design/install.sh',
    tone: 'sand',
  },
  {
    slug: 'reading-shelf',
    name: 'Reading Shelf',
    kind: 'Web',
    line: 'My read-later list for articles, videos and podcasts. Claude can add to it, and it reads articles out loud.',
    repo: 'alialfredji/reading-shelf',
    tone: 'sage',
  },
  {
    slug: 'media-extractor',
    name: 'Media Extractor',
    kind: 'Web',
    line: 'Paste a public YouTube, Instagram or LinkedIn link and get back the text, transcript, images and video. Runs on your own computer.',
    repo: 'alialfredji/media-extractor-tool',
    tone: 'sky',
  },
  {
    slug: 'creator-video-studio',
    name: 'Creator Video Studio',
    kind: 'Kit',
    line: 'Make product videos and explainers from code. Start from an example, change it, export an MP4.',
    repo: 'alialfredji/creator-video-studio',
    tone: 'blush',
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
    slug: 'convos-raycast',
    name: 'Convos for Raycast',
    kind: 'Raycast extension',
    line: 'Find an old AI conversation from Raycast and jump straight back into it.',
    repo: 'alialfredji/convos-raycast',
    tone: 'sand',
  },
  {
    slug: 'ai-native-kit',
    name: 'ai-native-kit',
    kind: 'CLI',
    line: 'One command that sets up a code project with the rules and checks coding agents need to work in it.',
    repo: 'alialfredji/ai-native-kit',
    tone: 'lilac',
  },
  {
    slug: 'substack-reply-inbox',
    name: 'Substack Reply Inbox',
    kind: 'Web',
    line: 'One list of every reply and mention on your Substack posts and notes, so you don’t miss one.',
    repo: 'alialfredji/substack-reply-inbox',
    tone: 'sage',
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
    slug: 'yt-transcript-mcp',
    name: 'yt-transcript-mcp',
    kind: 'Plugin',
    line: 'Lets Claude read the transcript of a YouTube video.',
    repo: 'alialfredji/yt-transcript-mcp',
    install: 'claude mcp add yt-transcript -- npx -y yt-transcript-mcp',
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
  {
    slug: 'cc-switch',
    name: 'cc-switch',
    kind: 'CLI',
    line: 'Switch Claude Code to a different AI provider with one command.',
    repo: 'alialfredji/cc-switch',
    install: 'npm install -g @alialf/cc-switch',
    tone: 'sand',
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
    line: 'My studio. We set up AI for teams, build websites, products and internal tools and connect the systems a business already has.',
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
