import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Builds public/og-image.png, the 1200x630 link-preview card, in the site's
// base-design look: off-white page, near-black ink, grey second half of the
// headline, B&W portrait. It repeats the hero copy in src/config/profile.ts;
// rerun this script when that copy changes.
const width = 1200;
const height = 630;
const photoW = 400;
const photoH = 500;
const radius = 28;

const portrait = await sharp(
  fileURLToPath(new URL('../src/assets/profile-portrait.png', import.meta.url)),
)
  .resize(photoW, photoH, { fit: 'cover', position: 'top' })
  .composite([
    {
      input: Buffer.from(
        `<svg width="${photoW}" height="${photoH}"><rect width="${photoW}" height="${photoH}" rx="${radius}" fill="#fff"/></svg>`,
      ),
      blend: 'dest-in',
    },
  ])
  .png()
  .toBuffer();

// Inter Tight is the site font; the fallbacks keep the card close when it is
// not installed on the machine that runs this script.
const sans = "'Inter Tight', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const x = 540;
const text = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="#f7f7f7"/>
  <text font-family="${sans}" font-size="60" font-weight="600" letter-spacing="-1.8">
    <tspan x="${x}" y="168" fill="#6f6f71">Ali Alfredji.</tspan>
    <tspan x="${x}" y="240" fill="#171717">I build software</tspan>
    <tspan x="${x}" y="312" fill="#171717">and the businesses</tspan>
    <tspan x="${x}" y="384" fill="#171717">around it.</tspan>
  </text>
  <text font-family="${sans}" font-size="28" fill="#6f6f71">
    <tspan x="${x}" y="452">Engineer and founder. ZAYL Tech.</tspan>
  </text>
  <rect x="${x}" y="508" width="226" height="44" rx="22" fill="#ffd426"/>
  <text x="${x + 113}" y="537" text-anchor="middle" font-family="${sans}" font-size="20" font-weight="500" fill="#171717">ali.alfredji.com</text>
</svg>`;

const image = await sharp(Buffer.from(text))
  .composite([{ input: portrait, left: 65, top: 65 }])
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(new URL('../public/og-image.png', import.meta.url), image);
