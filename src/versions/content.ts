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
    lead: 'I taught myself to code in 2015 to build a startup with my brother. Ten years on, I run ZAYL, a studio that builds software for businesses, and I still make a small app or tool for myself most weeks. I write about all of it in Modern Builder, my newsletter.',
  },
  v2: {
    headline: 'Always building something.',
    lead: "Most of what I build starts with a problem of my own. Like my laptop stopping long coding jobs every time I closed the lid. This is everything I've made, newest first.",
  },
  v3: {
    headline:
      'In 2015 I wanted to start a software company. I couldn’t code, so I learned.',
    lead: 'Ten years later I work as a senior engineer and run my own small studio, ZAYL. I still learn something new most weeks.',
  },
  /** Round 4. Notebook: the home is a stream of notes, essays and releases. */
  v6: {
    headline: 'This is my notebook. Everything I build and learn ends up here.',
    lead: 'I’m Ali, a self-taught engineer and founder in Malmö. Below are my short notes, the longer essays from Modern Builder, and new versions of the apps I make. Newest first.',
  },
  /** Round 4. Index: an archive of everything since 2015. */
  v7: {
    headline:
      'I’ve been making things since 2015. Here is all of it, in one list.',
    lead: 'It starts with the company I learned to code for and goes up to the app I put out last week. Some are finished, some were experiments.',
  },
};

/** The short story. Used by About pages and the Story version. */
export const story = [
  {
    year: '2015',
    title: 'The startup',
    body: 'My brother and I started a company in influencer marketing that later became Mysocial. We couldn’t afford an engineer, so I became one. I learned from YouTube, from online courses and from a friend who became my mentor and answered far too many of my questions.',
  },
  {
    year: '2017',
    title: 'Engineering lead',
    body: 'I grew from junior engineer to leading Mysocial’s engineering. The lesson I still write about most came from there. We kept building while our focus was spread across too many directions, when what mattered was understanding our customers.',
  },
  {
    year: '2019',
    title: 'Senior engineer',
    // CHECK: names IKEA. Ali keeps IKEA out of his LinkedIn headline.
    // CHECK: dropped "the backend behind kitchen planning" (IKEA work details stay private unless on LinkedIn).
    body: 'I’ve also worked as a senior engineer at a transport startup, a music app and IKEA, on cloud and data systems.',
  },
  {
    year: '2026',
    title: 'ZAYL and Modern Builder',
    body: 'I started ZAYL, a small studio that builds software for businesses. Most of them know what they need but have no time to set it up. Modern Builder, my newsletter, is where I write down what I learn while doing it.',
  },
  {
    year: 'Now',
    title: 'Side projects',
    body: 'I still build something small most weeks, just for the joy of it. Lately that was Lidrun, a Mac app that keeps my coding tools running when I close the lid, and my first 3D videos in Blender.',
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

/**
 * Ali's principles, kept to what he has said or published in his own words
 * (voice notes, Start Here, the 6 Dec essay). CHECK: the list was cut from 7.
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
    date: '2026-12-16',
    kind: 'Shipped',
    text: 'Lidrun got its own site.',
    href: 'https://zayl.dev/lidrun/',
  },
  // HIDDEN until Ali says the reading list can be public:
  // 2026-12-16 Shipped: My reading list can now read articles out loud.
  {
    date: '2026-12-15',
    kind: 'Shipped',
    text: 'Lidrun 0.4.2, now signed and checked by Apple, so it opens without a warning.',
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
    text: 'convos 0.6.0. It finds old AI coding conversations, and now installs with one command.',
    href: 'https://github.com/alialfredji/convos',
  },
  // HIDDEN until Ali says browser history search can be public:
  // 2026-12-09 Shipped: A Raycast extension that searches my history in every browser at once.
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
    text: 'ZAYL, my studio. We build the systems businesses run on.',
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
      {
        name: 'Warp',
        role: 'My terminal, where I type commands. Most days start here.',
      },
      {
        name: 'Claude Code',
        role: 'An AI coding tool. It writes most of my code now, and I review it.',
      },
      {
        name: 'Raycast',
        role: 'Mac launcher. I’ve built a few extensions for it.',
      },
      { name: 'Obsidian', role: 'Notes, plans and everything I learn.' },
      { name: 'Voicenotes', role: 'Most of my ideas start as a voice note.' },
      { name: 'Chrome', role: 'Browser.' },
    ],
  },
  {
    group: 'Building',
    items: [
      {
        name: 'Codex',
        role: 'OpenAI’s coding tool. I use it next to Claude Code.',
      },
      { name: 'Orca', role: 'Runs several AI coding sessions side by side.' },
      { name: 'GitHub', role: 'Where all my code lives.' },
      { name: 'Cloudflare', role: 'Hosting and domains for my sites.' },
      { name: 'OrbStack', role: 'Runs Docker on my Mac.' },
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
      {
        name: 'Lidrun',
        role: 'Keeps my coding tools running when I close the lid.',
      },
      {
        name: 'convos',
        role: 'Finds and reopens old AI coding conversations.',
      },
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
    body: 'On a walk or in the car. Later an AI coding tool turns the note into a task, asks me the questions I skipped, and builds a first version when I say go.',
  },
  {
    title: 'Start with as little friction as possible.',
    body: 'I keep the first step small, so I actually start. Often the first version is ready the same evening.',
  },
  {
    title: 'Get it out, then improve it.',
    body: '“This is the first version of it. We can always improve it, don’t get stuck.” I say that to myself most weeks.',
  },
  {
    title: 'I review everything.',
    body: 'AI tools write a lot of my code now. I read every change before it goes live, the way I’d review a colleague’s work, and I decide what ships.',
  },
  {
    title: 'One look for everything.',
    body: 'Every app and site I build starts from the same colours, fonts and parts, so I spend my time on the problem instead of the styling.',
  },
  {
    title: 'Breaks are part of the work.',
    body: 'I can sit for two or three hours without noticing. So I built an app that pulls my whole screen into a black hole until I step away.',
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
  // CHECK: dropped "every second Sunday". Recent essays came out on Sundays and Thursdays.
  pitch:
    'My newsletter on Substack. I write about the things I build and what I learn from them, for founders, business owners and anyone building a product.',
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
