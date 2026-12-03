#!/usr/bin/env node
/**
 * Generates the PNG icons used by the Chrome/Edge builds from a single SVG
 * source. Run with `pnpm icons` after changing the brand mark.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'apps/extension/public/icon');
const sizes = [16, 32, 48, 128];

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6d8bff"/>
      <stop offset="1" stop-color="#5a5cf0"/>
    </linearGradient>
  </defs>
  <rect width="128" height="128" rx="34" fill="url(#bg)"/>
  <rect x="30" y="30" width="68" height="20" rx="10" fill="#ffffff" opacity="0.94"/>
  <rect x="30" y="54" width="68" height="20" rx="10" fill="#ffffff" opacity="0.72"/>
  <rect x="30" y="78" width="68" height="20" rx="10" fill="#ffffff" opacity="0.46"/>
</svg>
`;

await mkdir(outDir, { recursive: true });
for (const size of sizes) {
  const buffer = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  const file = resolve(outDir, `${size}.png`);
  await writeFile(file, buffer);
  console.log(`icon ${size}×${size} → ${file}`);
}
