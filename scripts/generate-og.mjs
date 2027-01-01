/**
 * Generates the social preview image and the raster favicons.
 *
 * The structure in the card is the same Cα trace the home page renders, drawn
 * from the same committed coordinate file — so the link preview and the site
 * cannot drift apart.
 *
 *   node scripts/generate-og.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');

const trace = JSON.parse(readFileSync(resolve(root, 'src/data/structure-trace.json'), 'utf8'));

const W = 1200;
const H = 630;

const BG = '#0d1117';
const INK = '#e8ecf2';
const MUTED = '#8b95a5';

/* Rotate about the vertical axis and project, matching src/lib/structure.ts. */
const ANGLE = (28 * Math.PI) / 180;
const cos = Math.cos(ANGLE);
const sin = Math.sin(ANGLE);

// The card is landscape, so the fibre lies on its side: model Y maps to screen X.
const SCALE = 232;
const CX = 908;
const CY = H / 2;

function project([x, y, z]) {
  const rx = x * cos + z * sin;
  const rz = z * cos - x * sin;
  const depth = 1 / (1 + rz * 0.22);
  return [CX + y * SCALE * depth, CY + rx * SCALE * depth];
}

const paths = trace.chains
  .map((chain, i) => {
    const d = chain
      .map((p, j) => {
        const [px, py] = project(p);
        return `${j === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`;
      })
      .join('');
    return `<path d="${d}" fill="none" stroke="url(#nc)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="${i === 0 ? 1 : 0.4}"/>`;
  })
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="nc" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6396ff"/>
      <stop offset="25%" stop-color="#2ac4e0"/>
      <stop offset="50%" stop-color="#46c96b"/>
      <stop offset="75%" stop-color="#f0a72c"/>
      <stop offset="100%" stop-color="#ff6b5e"/>
    </linearGradient>
    <linearGradient id="bar" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#6396ff"/>
      <stop offset="25%" stop-color="#2ac4e0"/>
      <stop offset="50%" stop-color="#46c96b"/>
      <stop offset="75%" stop-color="#f0a72c"/>
      <stop offset="100%" stop-color="#ff6b5e"/>
    </linearGradient>
  </defs>

  <rect width="${W}" height="${H}" fill="${BG}"/>
  ${paths}

  <rect x="80" y="196" width="86" height="5" rx="2.5" fill="url(#bar)"/>

  <text x="80" y="270" font-family="Georgia, 'Times New Roman', serif" font-size="82" fill="${INK}">Mukul Sherekar</text>
  <text x="80" y="332" font-family="Helvetica, Arial, sans-serif" font-size="30" fill="${MUTED}">Protein biochemist &#183; AI engineer</text>

  <text x="80" y="424" font-family="Helvetica, Arial, sans-serif" font-size="25" fill="${INK}" opacity="0.82">4 PDB depositions &#183; 5 publications</text>
  <text x="80" y="464" font-family="Helvetica, Arial, sans-serif" font-size="25" fill="${INK}" opacity="0.82">Protein design &#183; machine learning</text>

  <text x="80" y="548" font-family="'Courier New', monospace" font-size="20" fill="${MUTED}" letter-spacing="2">PDB 6CU2 &#183; msherekar.github.io</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(resolve(root, 'public/og.png'));
console.log('Wrote public/og.png');

/* Raster icons from the SVG favicon. */
const favicon = readFileSync(resolve(root, 'public/favicon.svg'));

await sharp(favicon, { density: 384 })
  .resize(180, 180)
  .png()
  .toFile(resolve(root, 'public/apple-touch-icon.png'));
console.log('Wrote public/apple-touch-icon.png');

// A 32x32 PNG renamed to .ico — every browser in use reads PNG-in-ICO, and this
// avoids pulling in an ICO encoder for one file.
const png32 = await sharp(favicon, { density: 256 }).resize(32, 32).png().toBuffer();
writeFileSync(resolve(root, 'public/favicon.ico'), png32);
console.log('Wrote public/favicon.ico');
