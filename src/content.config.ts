/**
 * Notes: short posts Ali publishes on the site.
 *
 * Published notes live in `src/content/notes/` and are public (the repo is
 * public). Drafts live in `drafts/notes/` (or DRAFTS_DIR), which git ignores,
 * so a draft written from a voice note never reaches GitHub before Ali
 * publishes it. Drafts only show on the site when SHOW_DRAFTS=1 (preview).
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const note = z.object({
  title: z.string(),
  date: z.coerce.date(),
  /** One line for lists and link previews. */
  summary: z.string().optional(),
  /** `story` is the write-up behind a project, shown on its project page. */
  kind: z.enum(['note', 'story']).default('note'),
  /** A showcase slug (src/data/showcase.ts) when the note is about a project. */
  project: z.string().optional(),
  /** Building, Tools, Business, Writing or Life. */
  topics: z.array(z.string()).default([]),
  /** Public line on where the note came from, e.g. "Started as a voice note." */
  origin: z.string().optional(),
  /** An outside link the note is about. */
  link: z.url().optional(),
  /** PRIVATE. Where a draft came from. The admin strips it on publish. */
  sources: z
    .array(
      z.object({
        type: z.string(),
        label: z.string(),
        date: z.coerce.date().optional(),
        ref: z.string().optional(),
      }),
    )
    .optional(),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notes' }),
  schema: note,
});

// Drafts are not even read unless this is a preview build, so their text
// can't end up in a public build's files.
const drafts = defineCollection({
  loader: glob({
    pattern: process.env.SHOW_DRAFTS === '1' ? '**/*.md' : '_no-drafts/*.md',
    base: process.env.DRAFTS_DIR || './drafts/notes',
  }),
  schema: note,
});

export const collections = { notes, drafts };
