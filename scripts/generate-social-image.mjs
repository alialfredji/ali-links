import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Builds public/og-image.png, the 1200x630 link-preview card. It repeats the
// hero copy in src/config/profile.ts; rerun this script when that copy changes.
const width = 1200;
const height = 630;
const photo = 300;

const portrait = await sharp(
  fileURLToPath(
    new URL('../src/assets/profile-pic-square.png', import.meta.url),
  ),
)
  .extract({ left: 127, top: 40, width: 1000, height: 1000 })
  .resize(photo, photo, { kernel: 'lanczos3' })
  .composite([
    {
      input: Buffer.from(
        `<svg width="${photo}" height="${photo}"><rect width="${photo}" height="${photo}" rx="48" fill="#fff"/></svg>`,
      ),
      blend: 'dest-in',
    },
  ])
  .png()
  .toBuffer();

const sans = "'Helvetica Neue', Helvetica, Arial, sans-serif";
const mono = 'Menlo, Monaco, monospace';
const text = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${width}" height="${height}" fill="#090a0c"/>
  <rect x="40" y="40" width="1120" height="550" rx="40" fill="#111317" stroke="#252931"/>
  <rect x="99.5" y="164.5" width="${photo + 1}" height="${photo + 1}" rx="48" fill="#16191e" stroke="#2c3038"/>
  <text x="100" y="108" font-family="${mono}" font-size="22" fill="#777e87">~/profile</text>
  <text x="460" y="222" font-family="${sans}" font-size="68" font-weight="700" letter-spacing="-2" fill="#f4f5f7">Ali Alfredji</text>
  <text font-family="${sans}" font-size="38" font-weight="500" letter-spacing="-0.5" fill="#f4f5f7">
    <tspan x="460" y="300">I build AI systems and products</tspan>
    <tspan x="460" y="348">that fix real business problems.</tspan>
  </text>
  <text font-family="${sans}" font-size="26" fill="#b9bec6">
    <tspan x="460" y="412">Tech entrepreneur and engineer,</tspan>
    <tspan x="460" y="448">for people, teams and companies.</tspan>
  </text>
  <text x="460" y="526" font-family="${mono}" font-size="22" fill="#c8ff66">ali.alfredji.com</text>
</svg>`;

const image = await sharp(Buffer.from(text))
  .composite([{ input: portrait, left: 100, top: 165 }])
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(new URL('../public/og-image.png', import.meta.url), image);
