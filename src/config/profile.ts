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
      /** Renders an inline panel below the button instead of navigating away. */
      expands: 'newsletter';
    };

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
  /** The intro under the headline. Doubles as the About text. */
  lead: string;
  email: string;
  /** The studio Ali runs. Shown as a link and used in JSON-LD (`worksFor`). */
  company: Company;
  image: ProfileImage;
  // banner: ProfileImage;
  socials: readonly SocialLink[];
  links: readonly PrimaryLink[];
  newsletter: Newsletter;
}

const email = 'alfredjiali@gmail.com';
const company: Company = { name: 'ZAYL Tech', url: 'https://zayl.tech' };
const linkedinIcon = {
  path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.941v5.665H9.351V9h3.414v1.561h.048c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM3.555 20.452h3.555V9H3.555z',
};

export const profile: Profile = {
  name: 'Ali Alfredji',
  headline: 'I build software and the businesses around it',
  lead: "I taught myself to code to build a startup with my brother, and I've been shipping products ever since. Today I run ZAYL Tech, a product and systems studio in Malmö, and write about what I'm learning in Modern Builder.",
  email: email,
  company,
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
      expands: 'newsletter',
    },
    {
      id: 'studio',
      label: `Work with me at ${company.name}`,
      href: company.url,
    },
    {
      id: 'book-call',
      label: 'Book a 30-minute call',
      href: 'https://cal.com/zayltech/30min',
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
    pitch: 'Field notes on software, business and the decisions behind them.',
    cadence: 'A new essay every second Sunday.',
  },
};
