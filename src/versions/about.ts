/**
 * The About page story. Pages render this shape; the words live here.
 */

export const about = {
  /** Two-tone headline: `muted` is the grey lead, `rest` is ink. */
  headline: {
    muted: 'Hi, I’m Ali.',
    rest: 'I’m an engineer and founder in Malmö, and I’ve been building things since 2015.',
  },
  /** For a stranger: who I am, what I do, in plain words. */
  intro: [
    'In 2015 I wanted to start a software company with my brother. I couldn’t code, and we couldn’t afford an engineer. So I taught myself to code with some support from my former colleague and mentor, Marco.',
    'That company became Mysocial. I spent 8 years there and grew into leading the engineering. I’ve also worked as a senior engineer at other companies like IKEA, Moodagent and Passenger One, and in 2026 I started ZAYL, an AI-native studio getting businesses and professionals up to speed with AI, software and data.',
    'I’m always making and learning something. Sometimes it’s a new small app for myself, other times an essay for Modern Builder, my newsletter. Most of it ends up on this site.',
  ],
  /** The story, oldest first. `body` is short paragraphs. */
  chapters: [
    {
      period: '2009',
      title: 'Before code',
      body: [
        'I didn’t start in tech. After school I worked in sales, customer service and admin jobs in Malmö, and as a talent recruiter for a YouTube network.',
        'So when I started building software, I understood the business side much better than the code.',
      ],
    },
    {
      period: '2015',
      title: 'A startup with my brother',
      body: [
        'My brother had worked with YouTube creators, and in 2015 he got me to start a company with him. We began in influencer marketing, connecting businesses with creators who showed their products in videos.',
        'We wanted to build our own software, so I decided to become the engineer. That company later became Mysocial.',
      ],
    },
    {
      period: '2017',
      title: 'Learning on the job',
      body: [
        'My mentor was Marco, a senior engineer. He wrote code side by side with me, showed me how real projects were set up, and sent me off to read the docs.',
        'I spent most evenings studying, with YouTube, online courses and a lot of searching. And I asked him far too many questions.',
        'The first big thing I worked on was a tool for brands to find and manage influencers, and the data system behind it. It went through more than 100 million Instagram profiles to find the influencers.',
      ],
    },
    {
      period: '2018',
      title: 'From engineer to lead',
      body: [
        'At Mysocial I went from junior engineer to senior, and in 2020 to engineering lead. In a small startup you do what’s needed, so I also handled support, hiring and finances.',
        'The lesson I still write about most came from there. We kept building while our focus was spread across too many directions. What mattered was understanding our customers and solving their problems. I wish I’d seen that earlier.',
      ],
    },
    {
      period: '2019',
      title: 'Engineer at other companies',
      body: [
        'From 2019 to 2021 I also worked half time at Passenger One, a transport startup in Malmö. In 2023 I went to Moodagent, a music app in Copenhagen, and worked on cloud and data.',
        'Since December 2024 I’ve worked as a senior software engineer.',
      ],
    },
    {
      period: '2026',
      title: 'ZAYL and Modern Builder',
      body: [
        'In 2026 I started ZAYL, an AI-native studio in Malmö. Most businesses know what they need but have no time to set it up. We do that for them, from AI for the team to websites and internal tools.',
        'The same year I started Modern Builder, a newsletter on Substack. I write about the things I build, how I decide what’s worth my time, and what I learn on the way.',
      ],
    },
  ],
  /** What my days look like. Nothing dated here: news goes in the Log. */
  today: {
    title: 'What I do now',
    body: [
      'Most of my days are engineering. The rest goes to ZAYL, my writing and whatever I’m building that week.',
      'I also like trying things I’ve never done. The newest ones are in the Log.',
      'I want it to stay fun. If an idea looks interesting, I build a rough first version and see where it goes.',
    ],
  },
  /** Small facts for a side column. */
  facts: [
    { label: 'Lives in', value: 'Malmö, Sweden' },
    { label: 'Speaks', value: 'English, Swedish and Arabic' },
    { label: 'Building since', value: '2015' },
    { label: 'Runs', value: 'ZAYL, an AI and software studio' },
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
