/**
 * Every word the five prototype versions use. Builders render this; they do
 * not write copy of their own. Facts come from Ali's essays, voice notes and
 * vault (see the research notes in the PR). Lines marked CHECK need Ali's OK.
 */
import live from '../data/live.json';
import { showcase, ventures } from '../data/showcase';

export { showcase, ventures, live };

export const links = {
  newsletter: 'https://alialf.substack.com',
  subscribe: 'https://alialf.substack.com/subscribe',
  studio: 'https://zayl.tech',
  call: 'https://cal.com/zayltech/30min',
  email: 'mailto:alfredjiali@gmail.com',
  github: 'https://github.com/alialfredji',
  linkedin: 'https://linkedin.com/in/alialfredji',
  startHere: 'https://alialf.substack.com/p/start-here',
};

export const person = {
  name: 'Ali Alfredji',
  place: 'Malmö, Sweden',
  languages: 'English, Swedish and Arabic',
  /** Approved for zayl.tech on 14 Dec. */
  linkedinFollowers: '20K+',
};

/** Headline and intro per version. The name is the muted lead phrase. */
export const intro = {
  v1: {
    headline: 'I build the systems businesses run on.',
    lead: 'I taught myself to code in 2015 to build a startup with my brother. Ten years on, I run ZAYL, a studio that builds software for businesses, and I still ship a side project most weeks. I write about all of it in Modern Builder.',
  },
  v2: {
    headline: 'Always building something.',
    lead: "Most of what I build starts with something that annoys me, like my agents dying every time I close the laptop. This is what I've shipped, newest first.",
  },
  v3: {
    headline:
      'In 2015 I wanted to start a software company. I couldn’t code, so I learned.',
    lead: 'Ten years later I’m an engineer, a founder and a writer, and I’m still learning something new every week.',
  },
  /** Round 4. The copy pass writes these. */
  v6: {
    headline: 'PLACEHOLDER Notebook headline.',
    lead: 'PLACEHOLDER Notebook lead.',
  },
  v7: {
    headline: 'PLACEHOLDER Index headline.',
    lead: 'PLACEHOLDER Index lead.',
  },
};

/** The short story. Used by About pages and the Story version. */
export const story = [
  {
    year: '2015',
    title: 'The startup',
    body: 'My brother and I started Mysocial, an influencer marketing platform. We couldn’t afford an engineer, so I became one. I learned from YouTube, from online courses and from a mentor who answered far too many of my questions.',
  },
  {
    year: '2017',
    title: 'Engineering lead',
    body: 'I rebuilt Mysocial from the ground up and grew into leading its engineering. The lesson I still write about most came from there. We kept building while our focus was spread too thin, when what mattered was understanding our customers.',
  },
  {
    year: '2019',
    title: 'Senior engineer',
    // CHECK: names IKEA. Ali keeps IKEA out of his LinkedIn headline.
    body: 'I’ve worked as a senior engineer at a transport startup, a music app and IKEA, on cloud, data and the backend behind kitchen planning.',
  },
  {
    year: '2026',
    title: 'ZAYL and Modern Builder',
    body: 'I started ZAYL because most businesses know what they need but have no time to set it up. Modern Builder is where I write down what I learn while doing it.',
  },
  {
    year: 'Now',
    title: 'Side projects',
    body: 'I still build something small most weeks, just for the joy of it. Lately that was a Mac app that keeps my agents running with the lid closed, and my first 3D videos in Blender.',
  },
];

/** Career rows for About pages. CHECK: the employer names. */
export const timeline = [
  { years: '2026 to now', role: 'Founder', org: 'ZAYL' },
  { years: '2024 to now', role: 'Senior software engineer', org: 'IKEA' },
  {
    years: '2023 to 2024',
    role: 'Senior cloud and data engineer',
    org: 'Moodagent',
  },
  {
    years: '2019 to 2021',
    role: 'Senior software engineer',
    org: 'Passenger One',
  },
  {
    years: '2015 to 2023',
    role: 'Co-founder, then engineering lead',
    org: 'Mysocial',
  },
];

/** Ali's own principles from the 9 Oct brand sessions, shortened. */
export const principles = [
  'Build before you’re ready.',
  'Learn by doing.',
  'Question everything, the AI included.',
  'Simplify.',
  'Think for yourself.',
  'Protect your attention.',
  'Life is short. Spend it on what matters.',
];

/** Things he made, dated. Newest first. Feeds the shipping log. */
export const log = [
  {
    date: '2026-12-16',
    kind: 'Shipped',
    text: 'Lidrun got its own site.',
    href: 'https://zayl.dev/lidrun/',
  },
  {
    date: '2026-12-16',
    kind: 'Shipped',
    text: 'My reading list can now read articles out loud.',
  },
  {
    date: '2026-12-15',
    kind: 'Shipped',
    text: 'Lidrun 0.4.2, signed and notarized by Apple.',
    href: 'https://github.com/alialfredji/lidrun',
  },
  {
    date: '2026-12-15',
    kind: 'Learned',
    text: 'Opened Blender for the first time and rendered five short 3D videos.',
  },
  {
    date: '2026-12-15',
    kind: 'Shipped',
    text: 'A new design system for everything I build.',
  },
  {
    date: '2026-12-10',
    kind: 'Wrote',
    text: 'What your email inbox costs you every morning',
    href: 'https://alialf.substack.com/p/what-your-email-inbox-costs-you-every',
  },
  {
    date: '2026-12-09',
    kind: 'Shipped',
    text: 'convos 0.6.0, now on Homebrew.',
    href: 'https://github.com/alialfredji/convos',
  },
  {
    date: '2026-12-09',
    kind: 'Shipped',
    text: 'A Raycast extension that searches every browser I use at once.',
  },
  {
    date: '2026-12-06',
    kind: 'Wrote',
    text: 'You can delegate thinking to AI. You still own the decision.',
    href: 'https://alialf.substack.com/p/you-can-delegate-thinking-to-ai-you',
  },
  {
    date: '2026-11-29',
    kind: 'Wrote',
    text: 'Stop asking AI for summaries. Ask what to do next.',
    href: 'https://alialf.substack.com/p/stop-asking-ai-for-summaries-ask',
  },
  {
    date: '2026-11-11',
    kind: 'Shipped',
    text: 'Voicenotes Controls 0.2.0 for Raycast.',
    href: 'https://github.com/alialfredji/voicenotes-controls',
  },
  {
    date: '2026-10-22',
    kind: 'Wrote',
    text: 'I kept skipping my breaks. So I built something harder to ignore.',
    href: 'https://alialf.substack.com/p/i-kept-skipping-my-breaks-so-i-built',
  },
  {
    date: '2026-10-16',
    kind: 'Shipped',
    text: 'Focused Break 0.7.1.',
    href: 'https://github.com/alialfredji/focused-break',
  },
  {
    date: '2026-09-27',
    kind: 'Wrote',
    text: 'The 4 levels of a business process',
    href: 'https://alialf.substack.com/p/the-4-levels-of-a-business-process',
  },
  {
    date: '2026-08-27',
    kind: 'Wrote',
    text: 'How I built my personal website from a note sketch',
    href: 'https://alialf.substack.com/p/how-i-built-my-personal-website-from',
  },
] as const;

/** The Now page. */
export const now = [
  {
    label: 'Building',
    text: 'ZAYL, my studio. We build the systems businesses run on.',
    href: 'https://zayl.tech',
  },
  {
    label: 'Just shipped',
    text: 'Lidrun 0.4.2. Closing the lid no longer stops my agents.',
    href: 'https://zayl.dev/lidrun/',
  },
  {
    label: 'Learning',
    text: '3D in Blender, and speaking in front of a room.',
  },
  { label: 'Reading', text: 'The 5 Types of Wealth by Sahil Bloom.' },
  // CHECK: family is "selective" in Ali's sharing rules.
  {
    label: 'Away from the screen',
    text: 'Football, hiking and time with my family.',
  },
];

/** What he uses. Short, factual roles only. CHECK: add hardware. */
export const uses = [
  {
    group: 'Every day',
    items: [
      { name: 'Warp', role: 'My terminal. Most days start here.' },
      {
        name: 'Claude Code',
        role: 'Writes most of my code now. I review and decide.',
      },
      { name: 'Raycast', role: 'Launcher, plus a few extensions I built.' },
      { name: 'Obsidian', role: 'Notes, plans and everything I learn.' },
      { name: 'Voicenotes', role: 'Most of my ideas start as a voice note.' },
      { name: 'Chrome', role: 'Browser.' },
    ],
  },
  {
    group: 'Building',
    items: [
      { name: 'Codex', role: 'My second coding agent.' },
      { name: 'Orca', role: 'Runs several agents side by side.' },
      { name: 'GitHub', role: 'Where everything lives.' },
      { name: 'Cloudflare', role: 'Hosting, domains and tunnels.' },
      { name: 'OrbStack', role: 'Docker on the Mac.' },
      { name: 'Tailscale', role: 'Reach my home server from anywhere.' },
    ],
  },
  {
    group: 'Writing and planning',
    items: [
      { name: 'Substack', role: 'Home of Modern Builder.' },
      { name: 'Todoist', role: 'Tasks.' },
      { name: 'tldraw', role: 'Sketching ideas before I build them.' },
      { name: 'Buffer', role: 'Schedules my posts.' },
    ],
  },
  {
    group: 'Made by me, used daily',
    items: [
      { name: 'Lidrun', role: 'Keeps my agents running with the lid closed.' },
      { name: 'convos', role: 'Finds any old AI conversation.' },
      { name: 'Focused Break', role: 'Makes me take my breaks.' },
      {
        name: 'Voicenotes Controls',
        role: 'Records voice notes from Raycast.',
      },
    ],
  },
];

/** Ways of working, for a How I work page. Quotes are Ali's own words. */
export const howIWork = [
  {
    title: 'Ideas start as voice notes.',
    body: 'On a walk or in the car. Later an agent turns the note into an issue, asks me the questions I skipped, and builds it when I say go.',
  },
  {
    title: 'Start with as little friction as possible.',
    body: 'The first version should take an evening. If it takes a month, I picked the wrong first version.',
  },
  {
    title: 'Ship, then improve.',
    body: '“This is the first version of it. We can always improve it, don’t get stuck.” I say that to myself most weeks.',
  },
  {
    title: 'I review everything.',
    body: 'Agents write a lot of my code. I read every change like a colleague’s pull request, and I decide what ships.',
  },
  {
    title: 'One look for everything.',
    body: 'Every app and site I build uses the same design system, so I spend my time on the problem.',
  },
  {
    title: 'Breaks are part of the work.',
    body: 'I built an app to make me take them. It works most days.',
  },
];

/** Work with me, adapted from the approved ZAYL lines. */
export const work = {
  title: 'Work with me',
  line: 'I run ZAYL, a small studio in Malmö. We build the systems your business runs on.',
  what: 'Products, internal tools, integrations, data and websites. AI where it helps, and sometimes no AI at all.',
  who: 'Founders, teams of 4 to 100, and shop owners who know what they need but have no time to set it up.',
  call: 'Book a free 30-minute call. Tell me what you need, and I’ll tell you what the next step is.',
};

/** Newsletter pitch. */
export const newsletter = {
  name: 'Modern Builder',
  pitch:
    'Field notes on building software, products and a business. A new essay every second Sunday.',
};

/**
 * OLD (round 3). Notes now live as Markdown in src/content/notes and
 * drafts/notes; read them with src/lib/notes.ts. Kept until v2 and v3 move.
 * Short blog notes. DRAFTS written from Ali's voice notes (15 Dec, 9 Dec,
 * 2 Dec) to show what the blog could look like. Not published anywhere.
 */
export const notes = [
  {
    slug: 'why-i-built-lidrun',
    date: '2026-12-16',
    title: 'Why I built Lidrun',
    body: [
      'I run Claude Code and Codex for hours at a time. Every time I closed my MacBook, the Mac went to sleep and the agent stopped. I came back to half-finished work.',
      'So I built Lidrun. It keeps the Mac awake while an agent is working, then lets it sleep as soon as the work is done.',
      'It’s free, signed by Apple, and the code is on GitHub. If your agents run long, try it and tell me what breaks.',
    ],
    href: 'https://zayl.dev/lidrun/',
  },
  {
    slug: 'every-idea-starts-as-a-voice-note',
    date: '2026-12-11',
    title: 'Every idea starts as a voice note',
    body: [
      'I get most ideas when I’m away from the desk. So I record them, rough and half-finished.',
      'An agent turns each note into an issue and asks me the questions I didn’t think about. When the answers are good enough, I say go, and it builds a first version I can review.',
      'Most ideas die at the questions. That’s fine. The ones that survive get built.',
    ],
  },
  {
    slug: 'my-first-week-with-blender',
    date: '2026-12-15',
    title: 'My first evening with Blender',
    body: [
      'I had never opened Blender. This week I connected it to an agent, described what I wanted, and rendered five short test videos.',
      'They’re rough. I want to make more.',
    ],
  },
];
