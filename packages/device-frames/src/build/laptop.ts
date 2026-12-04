import type { BuiltFrame, LaptopSpec, CameraSpec } from '../specs/types';
import {
  bezelGradient,
  deckMark,
  lensGradient,
  metalGradient,
  roundedPathD,
  screenMask,
  svgDocument,
  round,
} from './svg';

export function buildLaptop(spec: LaptopSpec): BuiltFrame {
  const padding = spec.padding ?? 16;
  const { width: bw, height: bh, radius: bodyRadius } = spec.body;
  const overhang = Math.round(bw * 0.05);
  const deckHeight = Math.max(180, Math.round(bh * 0.27));
  const bx = padding + overhang;
  const by = padding;
  const W = bw + padding * 2 + overhang * 2;
  const H = bh + padding * 2 + deckHeight;
  const rim = 8;
  const bezel = spec.bezel;

  const screen = {
    x: bx + bezel,
    y: by + bezel,
    width: bw - bezel * 2,
    height: bh - bezel - spec.chin,
    radius: 8,
  };

  const bodyPath = roundedPathD(bx, by, bw, bh, [bodyRadius, bodyRadius, bodyRadius, bodyRadius]);
  const glassPath = roundedPathD(bx + rim, by + rim, bw - rim * 2, bh - rim * 2, [
    bodyRadius - rim,
    bodyRadius - rim,
    bodyRadius - rim,
    bodyRadius - rim,
  ]);
  const screenPath = roundedPathD(screen.x, screen.y, screen.width, screen.height, [8, 8, 8, 8]);
  const chinMark =
    spec.showMark === false
      ? ''
      : deckMark(
          bx + bw / 2,
          screen.y + screen.height + spec.chin / 2,
          Math.min(46, spec.chin * 1.2),
          '#ffffff',
          0.16,
        );

  const defs = [
    metalGradient(),
    bezelGradient(),
    lensGradient(),
    screenMask('cut', W, H, screen),
  ].join('');

  const deckTop = by + bh - 6;
  const deckBottom = deckTop + deckHeight;
  const deckLeftTop = bx;
  const deckRightTop = bx + bw;
  const deckLeftBottom = bx - overhang;
  const deckRightBottom = bx + bw + overhang;
  const deckRadius = Math.min(18, deckHeight / 4);
  const deckPath = [
    `M ${round(deckLeftTop)} ${round(deckTop)}`,
    `L ${round(deckRightTop)} ${round(deckTop)}`,
    `L ${round(deckRightBottom)} ${round(deckBottom - deckRadius)}`,
    `Q ${round(deckRightBottom)} ${round(deckBottom)} ${round(deckRightBottom - deckRadius)} ${round(deckBottom)}`,
    `L ${round(deckLeftBottom + deckRadius)} ${round(deckBottom)}`,
    `Q ${round(deckLeftBottom)} ${round(deckBottom)} ${round(deckLeftBottom)} ${round(deckBottom - deckRadius)}`,
    `L ${round(deckLeftTop)} ${round(deckTop)}`,
    'Z',
  ].join(' ');

  const cx = bx + bw / 2;
  const keyboard = keyboardMarkup(cx, deckTop, deckHeight, bw);
  const trackpad = trackpadMarkup(cx, deckTop, deckHeight, bw);
  const deck = [
    `<path d="${deckPath}" fill="url(#metal)"/>`,
    `<path d="${deckPath}" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>`,
    `<rect x="${round(bx + 14)}" y="${round(deckTop - 2)}" width="${round(bw - 28)}" height="9" rx="4.5" fill="#000000" fill-opacity="0.3"/>`,
    `<path d="M ${round(deckLeftBottom - 10)} ${round(deckBottom + 1)} L ${round(deckRightBottom + 10)} ${round(deckBottom + 1)}" stroke="#000000" stroke-opacity="0.28" stroke-width="2"/>`,
    keyboard,
    trackpad,
  ].join('');

  const body = [
    deck,
    `<g mask="url(#cut)">`,
    `<path d="${bodyPath}" fill="url(#metal)"/>`,
    `<path d="${glassPath}" fill="url(#bezel)"/>`,
    `</g>`,
    `<path d="${bodyPath}" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1"/>`,
    `<path d="${glassPath}" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/>`,
    `<path d="${screenPath}" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>`,
    chinMark,
    cameraMarkup(spec.camera, screen, bx + bw / 2, by),
    `<path d="${roundedPathD(bx + 12, by + bh - 2, bw - 24, 1.2, [0.6, 0.6, 0.6, 0.6])}" fill="#000000" fill-opacity="0.35"/>`,
  ].join('');

  return { width: W, height: H, screen, svg: svgDocument(W, H, defs, body) };
}

function keyboardMarkup(
  cx: number,
  deckTop: number,
  deckHeight: number,
  bodyWidth: number,
): string {
  const rows = 5;
  const cols = 14;
  const keyboardWidth = bodyWidth * 0.74;
  const keyboardHeight = deckHeight * 0.56;
  const x = cx - keyboardWidth / 2;
  const y = deckTop + deckHeight * 0.14;
  const gap = 2.6;
  const keyWidth = (keyboardWidth - gap * (cols - 1)) / cols;
  const keyHeight = (keyboardHeight - gap * (rows - 1)) / rows;
  const parts = [
    `<rect x="${round(x - 9)}" y="${round(y - 8)}" width="${round(keyboardWidth + 18)}" height="${round(
      keyboardHeight + 16,
    )}" rx="8" fill="#08090d" fill-opacity="0.14" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1"/>`,
  ];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      if (row === rows - 1 && col >= 4 && col <= 9) continue;
      const keyX = x + col * (keyWidth + gap);
      const keyY = y + row * (keyHeight + gap);
      parts.push(
        `<rect x="${round(keyX)}" y="${round(keyY)}" width="${round(keyWidth)}" height="${round(
          keyHeight,
        )}" rx="${round(Math.min(2.6, keyHeight / 3))}" fill="#05060a" fill-opacity="0.38" stroke="#ffffff" stroke-opacity="0.07" stroke-width="0.7"/>`,
      );
    }
  }
  const spacebarX = x + 4 * (keyWidth + gap);
  const spacebarWidth = 6 * keyWidth + 5 * gap;
  const spacebarY = y + (rows - 1) * (keyHeight + gap);
  parts.push(
    `<rect x="${round(spacebarX)}" y="${round(spacebarY)}" width="${round(spacebarWidth)}" height="${round(
      keyHeight,
    )}" rx="${round(Math.min(2.6, keyHeight / 3))}" fill="#05060a" fill-opacity="0.38" stroke="#ffffff" stroke-opacity="0.07" stroke-width="0.7"/>`,
  );
  return parts.join('');
}

function trackpadMarkup(
  cx: number,
  deckTop: number,
  deckHeight: number,
  bodyWidth: number,
): string {
  const width = bodyWidth * 0.34;
  const height = deckHeight * 0.24;
  const x = cx - width / 2;
  const y = deckTop + deckHeight * 0.71;
  return [
    `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(
      height,
    )}" rx="7" fill="#05060a" fill-opacity="0.15" stroke="#ffffff" stroke-opacity="0.12" stroke-width="1"/>`,
    `<path d="M ${round(x + 8)} ${round(y + height - 2)} L ${round(x + width - 8)} ${round(
      y + height - 2,
    )}" stroke="#000000" stroke-opacity="0.22" stroke-width="1"/>`,
  ].join('');
}

function cameraMarkup(
  camera: CameraSpec,
  screen: { x: number; y: number; width: number; height: number },
  cx: number,
  bodyY: number,
): string {
  if (camera.type === 'none') return '';

  if (camera.type === 'notch') {
    const x = cx - camera.width / 2;
    const y = screen.y - 1.5;
    const r = camera.height / 2;
    return [
      `<path d="${roundedPathD(x, y, camera.width, camera.height, [0.01, 0.01, r, r])}" fill="#04050a"/>`,
      `<circle cx="${round(cx + camera.width / 2 - 14)}" cy="${round(y + camera.height / 2)}" r="3.2" fill="url(#lens)"/>`,
      `<circle cx="${round(cx + camera.width / 2 - 15)}" cy="${round(y + camera.height / 2 - 1)}" r="1.2" fill="#b9d4f6" fill-opacity="0.55"/>`,
    ].join('');
  }

  if (camera.type === 'dot') {
    const dotY = (bodyY + screen.y) / 2;
    return [
      `<circle cx="${round(cx)}" cy="${round(dotY)}" r="${round(camera.radius)}" fill="#05070c" stroke="#2a2e37" stroke-width="0.6"/>`,
      `<circle cx="${round(cx - camera.radius * 0.2)}" cy="${round(dotY - camera.radius * 0.2)}" r="${round(
        camera.radius * 0.5,
      )}" fill="url(#lens)"/>`,
    ].join('');
  }

  return '';
}
