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
  headline: 'Software engineer and founder. I build with AI every day.',
  subline:
    'I write about what works in Modern Builder, and I help small business owners hand their weekly admin to AI.',
  email: email,
  bio: [
    "I've built software and products for more than 10 years, in startups and in large companies.",
    'In 2015 I started a business with my brother without knowing how to code, so I learned to build it myself.',
    'Today most of my work happens together with AI, and I write down what I learn.',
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
      'How I build software and products with AI, what works and what breaks.',
  },
  workWithMe: {
    intro:
      'For owners of small businesses, 5 to 100 people. If someone on your team retypes the same things every week, AI can probably take that part. I set it up with you, and you decide what changes.',
    services: [
      {
        title: 'Get started with AI',
        description:
          'Pick the right tool, set it up properly and get your first routine running, like a short brief from your email every morning.',
      },
      {
        title: 'Hand over the weekly admin',
        description:
          'Supplier price lists, product pages, the same emails. AI does the typing, and a person checks it before anything goes live.',
      },
      {
        title: "Build what's missing",
        description: 'Tools, integrations and websites around your own data.',
      },
    ],
    callToAction:
      'Start with a free 30-minute call. Bring one task that eats your week.',
    // TODO(ali): swap to the ZAYL Tech site once zayl.tech is live.
    button: { label: 'Book a call', href: 'https://cal.com/alialfredji/30min' },
  },
};
