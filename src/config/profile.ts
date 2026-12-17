import type { ImageMetadata } from 'astro';
import {
  siGithub,
  siInstagram,
  siSubstack,
  siThreads,
  siYoutube,
} from 'simple-icons';

// import modernBuilderBanner from '../assets/modern-builder-banner-short.png';
import profilePic from '../assets/profile-portrait.png';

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
  | { id: string; label: string; href: string }
  | {
      id: string;
      label: string;
      /** Small second line under the label. */
      note?: string;
      /** Renders an inline panel below the button instead of navigating away. */
      expands: 'newsletter';
    };

export interface WorkWithMe {
  intro: string;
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
  pitch: string;
  cadence: string;
}

export interface Company {
  name: string;
  url: string;
}

export interface Profile {
  name: string;
  /** Shown big, after the name. No closing period; the page adds it. */
  headline: string;
  /** The line under the headline. */
  lead: string;
  email: string;
  /** The studio Ali runs. Shown as a link and used in JSON-LD (`worksFor`). */
  company: Company;
  bio?: readonly string[];
  image: ProfileImage;
  // banner: ProfileImage;
  socials: readonly SocialLink[];
  links: readonly PrimaryLink[];
  newsletter: Newsletter;
  workWithMe: WorkWithMe;
}

const email = 'alfredjiali@gmail.com';
const company: Company = { name: 'ZAYL Tech', url: 'https://zayl.tech' };
const linkedinIcon = {
  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.941v5.665H9.351V9h3.414v1.561h.048c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.555 20.452h3.555V9H3.555z',
};

export const profile: Profile = {
  name: 'Ali Alfredji',
  headline: 'Software engineer and founder',
  lead: 'I build with AI every day. I write about what works in Modern Builder, and I run ZAYL Tech, a small studio that builds the systems a business runs on.',
  email: email,
  company,
  bio: [
    "I've built software for more than 10 years, in startups and in large companies.",
    'In 2015 I started a business with my brother without knowing how to code, so I learned to build it myself.',
    'Today I build most things together with AI, and I write down what I learn.',
  ],
  image: {
    src: profilePic,
    alt: 'Ali Alfredji, black and white portrait',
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
      id: 'studio',
      label: `My studio: ${company.name}`,
      href: company.url,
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
    pitch:
      'How I build software and products with AI, what works and what breaks.',
    cadence: 'A new essay every second Sunday.',
  },
  workWithMe: {
    intro:
      'At ZAYL Tech we build the systems small businesses run on: web shops, internal tools, and the links between them. If your team types the same things into three places every week, we can take that work off them.',
    callToAction:
      'Start with a free 30-minute call. Bring one task that eats your week.',
    button: { label: 'Book a call', href: 'https://cal.com/zayltech/30min' },
  },
};
