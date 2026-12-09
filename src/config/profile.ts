import type { ImageMetadata } from 'astro';
import {
  siGithub,
  siInstagram,
  siSubstack,
  siThreads,
  siYoutube,
} from 'simple-icons';

// import modernBuilderBanner from '../assets/modern-builder-banner-short.png';
import profilePic from '../assets/profile-pic-square.webp';

export interface ProfileImage {
  src: ImageMetadata;
  alt: string;
}

export interface SocialLink {
  id: string;
  label: string;
  href: string;
  icon: { path: string };
}

export type PrimaryLink =
  | { id: string; label: string; note?: string; href: string }
  | {
      id: string;
      label: string;
      note?: string;
      /** Renders an inline panel below the row instead of navigating away. */
      expands: 'newsletter';
    };

export interface WorkWithMe {
  intro: string;
  services: readonly { title: string; description: string }[];
  callToAction: string;
  button: { label: string; href: string };
}

export interface Newsletter {
  /** Publication home. */
  publicationUrl: string;
  /**
   * Substack's subscribe page. The panel submits here as a plain GET form so the
   * email arrives prefilled. Substack's `/api/v1/free` endpoint cannot be used
   * directly: it rejects form-encoded bodies and blocks the CORS preflight for
   * JSON, so an in-page subscribe is not possible from another origin.
   */
  subscribeUrl: string;
  name: string;
  cadence: string;
  pitch: string;
}

export interface Profile {
  name: string;
  /** The positioning line shown first, under the name. */
  headline: string;
  subline: string;
  email: string;
  bio?: readonly string[];
  image: ProfileImage;
  // banner: ProfileImage;
  socials: readonly SocialLink[];
  links: readonly PrimaryLink[];
  newsletter: Newsletter;
  workWithMe: WorkWithMe;
}

const email = 'alfredjiali@gmail.com';
const linkedinIcon = {
  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.941v5.665H9.351V9h3.414v1.561h.048c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.555 20.452h3.555V9H3.555z',
};

export const profile: Profile = {
  name: 'Ali Alfredji',
  headline: 'I build AI systems and products that fix real business problems.',
  subline: 'Tech entrepreneur and engineer, for people, teams and companies.',
  email: email,
  // TODO(ali): the first draft said "I've started my own companies and worked
  // as a senior engineer on large systems". Only "10+ years across startups and
  // enterprise" is public today (Substack profile). Confirm and restore if wanted.
  bio: [
    "I've built software and products for more than 10 years, in startups and in large companies.",
    'Today I build with AI every day.',
    'I write about what I learn in Modern Builder.',
  ],
  image: {
    src: profilePic,
    alt: 'Ali Alfredji portrait photo',
  },
  // banner: {
  //   src: modernBuilderBanner,
  //   alt: 'Modern Builder.',
  // },
  socials: [
    {
      id: 'substack',
      label: 'Substack',
      href: 'https://substack.com/@alialfredji',
      icon: siSubstack,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://linkedin.com/in/alialfredji',
      icon: linkedinIcon,
    },
    {
      id: 'youtube',
      label: 'YouTube',
      href: 'https://youtube.com/@alialfredji',
      icon: siYoutube,
    },
    {
      id: 'threads',
      label: 'Threads',
      href: 'https://www.threads.com/@alialfredji',
      icon: siThreads,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/alialfredji/',
      icon: siInstagram,
    },
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/alialfredji',
      icon: siGithub,
    },
    // {
    //   id: 'tiktok',
    //   label: 'TikTok',
    //   href: 'https://tiktok.com/@aalfredji',
    //   icon: siTiktok,
    // },
  ],
  links: [
    {
      id: 'newsletter',
      label: 'Subscribe to Modern Builder',
      note: 'A new essay every second Sunday',
      expands: 'newsletter',
    },
    {
      id: 'notes',
      label: 'Notes and writing',
      href: 'https://substack.com/@alialfredji',
    },
    {
      id: 'contact',
      label: 'Email me',
      href: `mailto:${email}`,
    },
  ],
  newsletter: {
    publicationUrl: 'https://alialf.substack.com',
    subscribeUrl: 'https://alialf.substack.com/subscribe',
    name: 'Modern Builder',
    cadence: 'A new essay every second Sunday.',
    pitch:
      'Field notes on building with AI: software, products and the business decisions behind them.',
  },
  workWithMe: {
    intro:
      'I help people, teams and business owners use AI and software to fix real problems.',
    services: [
      {
        title: 'AI setup',
        description:
          'Get your team working with AI tools that fit how you already work.',
      },
      {
        title: 'Automation',
        description: 'Take the routine work off your plate.',
      },
      {
        title: 'Custom systems and products',
        description: 'From idea to something that runs.',
      },
    ],
    callToAction: 'Start with a free 30-minute call.',
    // TODO(ali): booking link. You already have https://cal.com/alialfredji/15min
    // (it was commented out before). Make a 30-min event and use it here, or use
    // the 15-min one and change callToAction to "Start with a free 15-minute call."
    button: { label: 'Book a call', href: `mailto:${email}?subject=Call` },
  },
};
