/**
 * Most words on the site live here and in about.ts. Pages render this; they
 * do not write copy of their own. Facts come from Ali's essays, voice notes
 * and vault.
 */
import live from '../data/live.json';
import { ventures } from '../data/showcase';
// Hand-written rows plus repos tagged `showcase` on GitHub.
import { projects as showcase } from '../data/projects';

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

/** Opens an email to Ali with the subject filled in. */
const emailAbout = (subject: string) =>
  `${links.email}?subject=${encodeURIComponent(subject)}`;

export const person = {
  name: 'Ali Alfredji',
  place: 'Malmö, Sweden',
  languages: 'English, Swedish and Arabic',
  /** Approved for zayl.tech on 14 Dec. */
  linkedinFollowers: '20K+',
};

/** Headlines of the list pages: grey lead, ink rest. */
export const heads = {
  projects: { lead: 'Projects.', rest: 'Things I made because I needed them.' },
  log: { lead: 'Log.', rest: 'What I shipped, wrote and learned lately.' },
  tools: {
    lead: 'Tools I use.',
    rest: 'The apps I open every day, and the ones I made for myself.',
    intro:
      'I work on a Mac, so some of these only run there. Each name links to the tool, so you can get it too.',
  },
};

/** The page for a link that goes nowhere. */
export const notFound = {
  lead: 'Not found.',
  rest: 'This page isn’t here.',
  line: 'Maybe it moved, or the link has a typo. These are good places to start.',
};

/** Under each note: ways to answer it. */
export const noteReplies = {
  email: 'Reply by email',
  linkedin: 'Message me on LinkedIn',
};

/** Home headline and intro. */
export const intro = {
  v1: {
    headline: 'I’d rather build it than wait for it.',
    lead: 'In 2015 my brother and I ran a startup and couldn’t afford an engineer, so I taught myself to code. Today I run ZAYL, an AI-native studio getting businesses and professionals up to speed with AI, software and data. On the side I build my own apps and write Modern Builder, a newsletter about what I learn.',
  },
};

/**
 * What Google and link previews show for pages where the visible headline is
 * too short or too long. Keep titles under 60 characters and descriptions
 * between 70 and 160.
 */
export const seo = {
  home: {
    title: 'Ali Alfredji, engineer and founder of ZAYL',
    description:
      'Self-taught engineer in Malmö and founder of ZAYL, an AI-native studio. I help businesses and professionals get up to speed with AI, software and data.',
  },
  projects: {
    description:
      'Apps, tools and open source projects I built, from Lidrun to my Raycast extensions. What each one does and why I made it.',
  },
  log: {
    description:
      'What I shipped, wrote and learned lately, by date: new apps, project updates, essays and notes.',
  },
};

/**
 * Ali's principles, kept to what he has said or published in his own words
 * (voice notes, Start Here, the 6 Dec essay).
 */
export const principles = [
  'Build a first version, then improve it. Don’t get stuck.',
  'Talk to customers early. At Mysocial we waited too long.',
  'You can delegate thinking to AI. You still own the decision.',
  'Have fun with it, and don’t make it complicated.',
];

/** Things he made, dated. Newest first. Feeds the shipping log. */
export const log = [
  {
    date: '2026-12-17',
    kind: 'Shipped',
    text: 'Made 14 more of my projects public on GitHub.',
    href: 'https://github.com/alialfredji?tab=repositories',
  },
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
    href: 'https://github.com/alialfredji/reading-shelf',
  },
  {
    date: '2026-12-15',
    kind: 'Shipped',
    text: 'Lidrun 0.4.2, now signed and checked by Apple, so it opens without a warning.',
    href: 'https://github.com/alialfredji/lidrun',
  },
  {
    date: '2026-12-15',
    kind: 'Learned',
    text: 'Opened Blender for the first time and rendered 5 short 3D videos.',
  },
  {
    date: '2026-12-15',
    kind: 'Shipped',
    text: 'One shared look for every app and site I build.',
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
    text: 'convos 0.6.0. It shows where each AI coding conversation started, and can search inside all of them.',
    href: 'https://github.com/alialfredji/convos',
  },
  {
    date: '2026-12-09',
    kind: 'Shipped',
    text: 'A Raycast extension that searches my history in every browser at once.',
    href: 'https://github.com/alialfredji/browser-history-raycast',
  },
  {
    date: '2026-12-09',
    kind: 'Shipped',
    text: 'Convos for Raycast, so I can reopen an old AI conversation without a terminal.',
    href: 'https://github.com/alialfredji/convos-raycast',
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
    text: 'Voicenotes Controls 0.2.0, for recording voice notes from Raycast.',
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
    text: 'Focused Break 0.7.1, the app that makes me take my breaks.',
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
    text: 'ZAYL, my studio. We set up AI for teams and build the tools and websites they need.',
    href: 'https://zayl.tech',
  },
  {
    label: 'Just shipped',
    text: 'Lidrun 0.4.2. Closing my laptop no longer stops my coding tools.',
    href: 'https://zayl.dev/lidrun/',
  },
  {
    label: 'Learning',
    text: '3D in Blender, and speaking in front of a room.',
  },
  { label: 'Reading', text: 'The 5 Types of Wealth by Sahil Bloom.' },
  {
    label: 'Away from the screen',
    text: 'Football, hiking and time with my family.',
  },
];

/** What he uses. Short, factual roles only. Each links to the tool. */
export const uses = [
  {
    group: 'Every day',
    items: [
      {
        name: 'Warp',
        href: 'https://www.warp.dev',
        role: 'My terminal, where I type commands. Most days start here.',
      },
      {
        name: 'Claude Code',
        href: 'https://claude.com/product/claude-code',
        role: 'An AI coding tool. It writes most of my code now, and I review it.',
      },
      {
        name: 'Raycast',
        href: 'https://www.raycast.com',
        role: 'Mac launcher. I’ve built a few extensions for it.',
      },
      {
        name: 'Obsidian',
        href: 'https://obsidian.md/download',
        role: 'Notes, plans and everything I learn.',
      },
      {
        name: 'Voicenotes',
        href: 'https://voicenotes.com',
        role: 'Most of my ideas start as a voice note.',
      },
      {
        name: 'Chrome',
        href: 'https://www.google.com/chrome/',
        role: 'Browser.',
      },
    ],
  },
  {
    group: 'Building',
    items: [
      {
        name: 'Codex',
        href: 'https://openai.com/codex/',
        role: 'OpenAI’s coding tool. I use it next to Claude Code.',
      },
      {
        name: 'Orca',
        href: 'https://orca.dev',
        role: 'Runs several AI coding sessions side by side.',
      },
      {
        name: 'GitHub',
        href: 'https://github.com',
        role: 'Where all my code lives.',
      },
      {
        name: 'Cloudflare',
        href: 'https://www.cloudflare.com',
        role: 'Hosting and domains for my sites.',
      },
      {
        name: 'OrbStack',
        href: 'https://orbstack.dev',
        role: 'Runs Docker on my Mac.',
      },
      {
        name: 'Tailscale',
        href: 'https://tailscale.com/download',
        role: 'Reach my home server from anywhere.',
      },
    ],
  },
  {
    group: 'Writing and planning',
    items: [
      {
        name: 'Substack',
        href: 'https://substack.com',
        role: 'Home of Modern Builder.',
      },
      { name: 'Todoist', href: 'https://www.todoist.com', role: 'Tasks.' },
      {
        name: 'tldraw',
        href: 'https://www.tldraw.com',
        role: 'Sketching ideas before I build them.',
      },
      {
        name: 'Buffer',
        href: 'https://buffer.com',
        role: 'Schedules my posts.',
      },
    ],
  },
  {
    group: 'Made by me, used daily',
    items: [
      {
        name: 'Lidrun',
        href: '/projects/lidrun/',
        role: 'Keeps my coding tools running when I close the lid.',
      },
      {
        name: 'convos',
        href: '/projects/convos/',
        role: 'Finds and reopens old AI coding conversations.',
      },
      {
        name: 'Focused Break',
        href: '/projects/focused-break/',
        role: 'Makes me take my breaks.',
      },
      {
        name: 'Voicenotes Controls',
        href: '/projects/voicenotes-controls/',
        role: 'Records voice notes from Raycast.',
      },
      {
        name: 'Browser History',
        href: '/projects/browser-history/',
        role: 'Finds any page I visited, in any browser.',
      },
      {
        name: 'Reading Shelf',
        href: '/projects/reading-shelf/',
        role: 'My read-later list. Claude adds to it for me.',
      },
      {
        name: 'Ask Claude for Raycast',
        href: '/projects/ask-claude-raycast/',
        role: 'Quick answers from Claude without leaving what I’m doing.',
      },
    ],
  },
];

/**
 * Every way to work with Ali, on one page (/work-with-me/).
 * Only the studio is open today. The others say "Coming later".
 */
export type OfferStatus = 'open' | 'later';

export interface Offer {
  id: string;
  name: string;
  status: OfferStatus;
  statusLabel: string;
  /** Who it is for, one short line. */
  for: string;
  body: string;
  cta: { label: string; href: string };
  secondary?: { label: string; href: string };
}

export const workWithMe = {
  title: 'Work with me',
  headline: 'A few ways we can work together.',
  lead: 'My studio is open for work now. The rest comes later, but email me if you’re interested or not sure what fits.',
  offers: [
    {
      id: 'studio',
      name: 'Build it with my studio',
      status: 'open',
      statusLabel: 'Open now',
      for: 'For businesses and professionals who want help with AI, software or data.',
      body: 'My studio, ZAYL, sets up AI for your team and builds custom AI, websites, products and internal tools. We also connect your systems and take over things you’ve already started.',
      cta: { label: 'Book a first call', href: links.call },
      secondary: { label: 'See ZAYL', href: links.studio },
    },
    {
      id: 'one-to-one',
      name: 'A 1:1 call',
      status: 'later',
      statusLabel: 'Coming later',
      for: 'For anyone stuck on one problem.',
      body: 'One hour with me on a video call. Bring the thing you’re stuck on, and leave with your next step.',
      cta: {
        label: 'Email me about a 1:1 call',
        href: emailAbout('A 1:1 call'),
      },
    },
    {
      id: 'coaching',
      name: 'Coaching',
      status: 'later',
      statusLabel: 'Coming later',
      for: 'For people who want to build their own apps with AI coding tools.',
      body: 'A few sessions over a few weeks, on your own project. I show you how I build, and you do the building.',
      cta: { label: 'Email me about coaching', href: emailAbout('Coaching') },
    },
    {
      id: 'teaching',
      name: 'Workshops and talks',
      status: 'later',
      statusLabel: 'Coming later',
      for: 'For teams, schools and meetups.',
      body: 'I show how I go from an idea to a working app in one session. Then everyone tries it on an idea of their own.',
      cta: {
        label: 'Email me about a workshop or talk',
        href: emailAbout('Workshops and talks'),
      },
    },
  ] satisfies Offer[],
  help: 'Not sure which one fits?',
  helpCta: { label: 'Email alfredjiali@gmail.com', href: links.email },
};

/**
 * The shop. Nothing is for sale yet, so every item says "Coming soon".
 * To add an item: add a row to `items`. Give it an `href` when it is ready
 * (a Gumroad, Lemon Squeezy or Substack link) and a `price` if it costs
 * money; the row then links there. `support` is the slot for a "buy me a
 * coffee" link; it shows only when `href` is set.
 */
export interface ShopItem {
  name: string;
  kind: 'Guide' | 'Checklist' | 'Kit' | 'Templates';
  /** One plain sentence: what you get. */
  line: string;
  /** Where to get it. No href means "Coming soon". */
  href?: string;
  /** "Free", or a price like "$19". Shown only with an href. */
  price?: string;
}

export const shop = {
  title: 'Shop',
  headline: 'Small things I made that you can use too.',
  lead: 'I want to share the checklists and guides I use in my own work. None of them are ready yet. If you want one, email me and I’ll tell you when it is.',
  listTitle: 'What’s coming',
  soonLabel: 'Coming soon',
  cta: { label: 'Email me about one', href: emailAbout('Shop') },
  support: {
    label: 'Buy me a coffee',
    /** Empty until there is a real page for it. */
    href: '',
    line: 'If something I made helped you, you can buy me a coffee.',
  },
  items: [
    {
      name: 'Writing that doesn’t sound like AI',
      kind: 'Checklist',
      line: 'The list I check every post against before I publish it, with what to write instead.',
    },
    {
      name: 'From voice note to first version',
      kind: 'Guide',
      line: 'How I turn a rough voice note into a first working version, step by step.',
    },
    {
      name: 'My AI coding setup',
      kind: 'Guide',
      line: 'The tools and settings behind how I build most weeks, with the files to copy into your own setup.',
    },
  ] satisfies ShopItem[] as ShopItem[],
};

/** Newsletter pitch. */
export const newsletter = {
  name: 'Modern Builder',
  pitch:
    'My newsletter on Substack. Every 1-2 weeks I write about the things I build and what I learn from them, for founders, business owners and anyone building a product.',
};
