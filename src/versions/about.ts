/**
 * The About story, used by every round 4 version. Builders render this shape;
 * the copy pass owns the words. Lines marked CHECK need Ali's OK.
 */

export const about = {
  /** Two-tone headline: `muted` is the grey lead, `rest` is ink. */
  headline: {
    muted: 'Hi, I’m Ali.',
    rest: 'I’m an engineer and founder in Malmö, and I’ve been building things since 2015.',
  },
  /** For a stranger: who I am, what I do, in plain words. */
  intro: [
    'In 2015 I wanted to start a software company with my brother. I couldn’t code, and we couldn’t afford an engineer. So I learned, mostly in the evenings, with a lot of help from a mentor.',
    // CHECK: "eight years" matches the timeline (Mysocial 2015 to 2023).
    'That company became Mysocial. I spent eight years there and grew into leading the engineering. Since then I’ve worked as a senior engineer at other companies, and in 2026 I started ZAYL, a small studio that builds software for businesses.',
    'I’m always making something. Most weeks it’s a small app I need myself, or an essay for Modern Builder, my newsletter. All of it ends up on this site.',
  ],
  /** The story, oldest first. `body` is short paragraphs. */
  chapters: [
    {
      period: '2009',
      title: 'Before code',
      body: [
        // CHECK: these jobs are on LinkedIn. OK to show them here?
        'I didn’t start in tech. After school I worked in sales, customer service and admin jobs in Malmö, and as a talent recruiter for a YouTube network.',
        'So when I started building software, I understood the business side much better than the code.',
      ],
    },
    {
      period: '2015',
      title: 'A startup with my brother',
      body: [
        'My brother had worked with YouTube creators, and in 2015 he got me to start a company with him. We began in influencer marketing, connecting businesses with creators who showed their products in videos.',
        'We wanted to build our own software. We couldn’t afford an engineer, so I decided to become one. That company later became Mysocial.',
      ],
    },
    {
      period: '2017',
      title: 'Learning on the job',
      body: [
        'A friend who was a senior engineer became my mentor. He wrote code side by side with me, showed me how real projects were set up, and sent me off to read the docs.',
        'I spent most evenings studying, with YouTube, online courses and a lot of searching. And I asked him far too many questions.',
        // CHECK: "more than 100 million" is from your 15 May voice note. OK to publish?
        'The first big thing I worked on was a tool for brands to find and manage influencers, and the data system behind it. It went through more than 100 million Instagram profiles to find the influencers.',
      ],
    },
    {
      period: '2018',
      title: 'Leading the engineering',
      body: [
        'At Mysocial I went from junior engineer to senior, and in 2020 to engineering lead. In a small startup you do what’s needed, so I also handled support, hiring and finances.',
        'The lesson I still write about most came from there. We kept building while our focus was spread across too many directions. What mattered was understanding our customers and solving their problems. I wish I’d seen that earlier.',
      ],
    },
    {
      period: '2019',
      title: 'Engineer at other companies',
      body: [
        'From 2019 I also worked outside Mysocial. First half time at Passenger One, a transport startup in Malmö, then at Moodagent, a music app in Copenhagen, on cloud and data.',
        // CHECK: names IKEA. Ali keeps IKEA out of his LinkedIn headline.
        'Since December 2024 I’ve been a senior software engineer at IKEA.',
      ],
    },
    {
      period: '2026',
      title: 'ZAYL and Modern Builder',
      body: [
        'In 2026 I started ZAYL, a small software studio in Malmö. Most businesses know what they need but have no time to set it up. We build it for them, from websites to internal tools.',
        'The same year I started Modern Builder, a newsletter on Substack. I write about the things I build, how I decide what’s worth my time, and what I learn on the way.',
      ],
    },
  ],
  /** What my days look like now. */
  today: {
    title: 'What I do now',
    body: [
      'Most of my days are engineering. The rest goes to ZAYL, my writing and whatever I’m building that week.',
      'Lately that’s Lidrun, a Mac app that keeps my coding tools running when I close the lid, and convos, which finds my old AI coding conversations. Both are free and on GitHub.',
      'I also like trying things I’ve never done. This month I opened Blender for the first time and made five short 3D videos. Next I want to get better at speaking in front of a room.',
      'I want it to stay fun. If an idea looks interesting, I build a rough first version and see where it goes.',
    ],
  },
  /** Small facts for a side column. */
  facts: [
    { label: 'Lives in', value: 'Malmö, Sweden' },
    { label: 'Speaks', value: 'English, Swedish and Arabic' },
    { label: 'Building since', value: '2015' },
    { label: 'Runs', value: 'ZAYL, a software studio' },
    { label: 'Writes', value: 'Modern Builder, a newsletter' },
    { label: 'On LinkedIn', value: '20K+ followers' },
  ],
};

/** Words for the notes pages. */
export const notesPage = {
  title: 'Notes',
  lead: 'Short notes on what I’m building and learning. I write them while it’s fresh, so some are rough.',
};

/** Words for project pages. */
export const projectPage = {
  storyTitle: 'The story',
  logTitle: 'Releases',
  notesTitle: 'Notes about it',
};
