/**
 * Draws one share card as a 1200x630 PNG: name and small portrait on top,
 * the two-tone headline big in the middle, a yellow bar and the site at the
 * bottom. Same look as the site: Inter Tight, off-white page, near-black ink.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import type { ShareCard } from './share';

export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

const colors = {
  bg: '#f7f7f7',
  fg: '#171717',
  fg2: '#6f6f71',
  accent: '#ffd426',
};

const root = process.cwd();
const fontDir = join(root, 'node_modules/@fontsource/inter-tight/files');

let assets:
  | Promise<{
      fonts: { name: string; data: Buffer; weight: 400 | 600 }[];
      portrait: string;
    }>
  | undefined;

function loadAssets() {
  assets ??= (async () => {
    const [regular, semibold, portrait] = await Promise.all([
      readFile(join(fontDir, 'inter-tight-latin-400-normal.woff')),
      readFile(join(fontDir, 'inter-tight-latin-600-normal.woff')),
      sharp(join(root, 'src/assets/profile-portrait.png'))
        .resize(144, 144)
        .png()
        .toBuffer(),
    ]);
    return {
      fonts: [
        { name: 'Inter Tight', data: regular, weight: 400 as const },
        { name: 'Inter Tight', data: semibold, weight: 600 as const },
      ],
      portrait: `data:image/png;base64,${portrait.toString('base64')}`,
    };
  })();
  return assets;
}

type Node = {
  type: string;
  props: Record<string, unknown> & { style?: Record<string, unknown> };
};

const el = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  props: Record<string, unknown> = {},
): Node => ({ type, props: { ...props, style, children } });

const words = (text?: string) =>
  text ? text.split(/\s+/).filter(Boolean) : [];

/** Long headlines get a smaller size so they fit in four lines. */
function headlineSize(text: string): number {
  if (text.length <= 48) return 80;
  if (text.length <= 80) return 68;
  if (text.length <= 120) return 56;
  return 48;
}

export async function renderShareCard(
  card: ShareCard,
  siteHost: string,
): Promise<Buffer> {
  const { fonts, portrait } = await loadAssets();
  const headline = card.lead ? `${card.lead} ${card.rest}` : card.rest;
  const size = headlineSize(headline);

  const tree = el(
    'div',
    {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '64px 72px',
      background: colors.bg,
      color: colors.fg,
      fontFamily: 'Inter Tight',
    },
    [
      el('div', { display: 'flex', alignItems: 'center', gap: 20 }, [
        el(
          'img',
          { width: 72, height: 72, borderRadius: 999, objectFit: 'cover' },
          undefined,
          { src: portrait, width: 72, height: 72 },
        ),
        el('div', { fontSize: 32, fontWeight: 600 }, 'Ali Alfredji'),
      ]),
      el(
        'div',
        {
          display: 'flex',
          flexWrap: 'wrap',
          fontSize: size,
          fontWeight: 600,
          lineHeight: 1.1,
          letterSpacing: '-0.01em',
          maxWidth: 1040,
        },
        // One flex item per word, so the grey lead and the ink rest wrap
        // together like one line of text.
        [
          ...words(card.lead).map((w) => [w, colors.fg2] as const),
          ...words(card.rest).map((w) => [w, colors.fg] as const),
        ].map(([word, color]) =>
          el('span', { color, marginRight: size * 0.24 }, word),
        ),
      ),
      el(
        'div',
        {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 28,
          color: colors.fg2,
        },
        [
          el('div', { display: 'flex', alignItems: 'center', gap: 20 }, [
            el('div', {
              width: 56,
              height: 10,
              borderRadius: 5,
              background: colors.accent,
            }),
            el('div', {}, siteHost),
          ]),
          el('div', {}, card.meta ?? ''),
        ],
      ),
    ],
  );

  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    fonts,
    debug: process.env.OG_DEBUG === '1',
  });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
