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
  const W = bw + padding * 2;
  const H = bh + padding * 2;
  const bx = padding;
  const by = padding;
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

  const body = [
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
