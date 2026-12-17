/**
 * The About story, used by every round 4 version. Builders render this shape;
 * the copy pass owns the words. Lines marked CHECK need Ali's OK.
 */

export const about = {
  /** Two-tone headline: `muted` is the grey lead, `rest` is ink. */
  headline: {
    muted: 'I’m Ali.',
    rest: 'I build software, companies and the tools I wish existed.',
  },
  /** For a stranger: who I am, what I do, in plain words. */
  intro: [
    'PLACEHOLDER intro paragraph one.',
    'PLACEHOLDER intro paragraph two.',
  ],
  /** The story, oldest first. `body` is short paragraphs. */
  chapters: [
    {
      period: '2015',
      title: 'PLACEHOLDER',
      body: ['PLACEHOLDER'],
    },
  ],
  /** What my days look like now. */
  today: {
    title: 'What I do now',
    body: ['PLACEHOLDER'],
  },
  /** Small facts for a side column. */
  facts: [
    { label: 'Lives in', value: 'Malmö, Sweden' },
    { label: 'Speaks', value: 'English, Swedish and Arabic' },
  ],
};

/** Words for the notes pages. */
export const notesPage = {
  title: 'Notes',
  lead: 'PLACEHOLDER one line on what the notes are.',
};

/** Words for project pages. */
export const projectPage = {
  storyTitle: 'The story',
  logTitle: 'Releases',
  notesTitle: 'Notes about it',
};
