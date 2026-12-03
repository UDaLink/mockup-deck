/**
 * Dev tool: rasterises every generated frame into one contact sheet so frame work can be
 * reviewed without launching Chrome. Run `pnpm --filter @mockup-deck/device-frames sheet`.
 */
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { buildFrameSvg } from '@mockup-deck/core';
import { GENERATED_FRAMES } from '../src/generated/frames';

const packageRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..');
const columns = 4;
const cellWidth = 400;
const cellHeight = 320;
const gap = 16;
const rows = Math.ceil(GENERATED_FRAMES.length / columns);
const width = columns * cellWidth + (columns + 1) * gap;
const height = rows * cellHeight + (rows + 1) * gap;

const composites: Array<{ input: Buffer; left: number; top: number }> = [];

for (const [index, frame] of GENERATED_FRAMES.entries()) {
  const column = index % columns;
  const row = Math.floor(index / columns);
  const left = gap + column * (cellWidth + gap);
  const top = gap + row * (cellHeight + gap);

  const card = await sharp({
    create: {
      width: cellWidth,
      height: cellHeight,
      channels: 4,
      background: { r: 236, g: 239, b: 245, alpha: 1 },
    },
  })
    .png()
    .toBuffer();

  const rendered = await sharp(Buffer.from(buildFrameSvg(frame, frame.colors[0]?.id ?? '')), {
    density: 144,
  })
    .resize({ width: cellWidth - 48, height: cellHeight - 48, fit: 'inside' })
    .png()
    .toBuffer();

  const meta = await sharp(rendered).metadata();
  composites.push({
    input: card,
    left,
    top,
  });
  composites.push({
    input: rendered,
    left: left + Math.round((cellWidth - (meta.width ?? 0)) / 2),
    top: top + Math.round((cellHeight - (meta.height ?? 0)) / 2),
  });
}

const output = resolve(packageRoot, 'preview-sheet.png');
await sharp({
  create: {
    width,
    height,
    channels: 4,
    background: { r: 205, g: 210, b: 220, alpha: 1 },
  },
})
  .composite(composites)
  .png()
  .toFile(output);

console.log(`Contact sheet → ${output}`);
