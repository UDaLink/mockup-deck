import type { BuiltFrame, CameraSpec, DesktopSpec } from '../specs/types';
import {
  bezelGradient,
  lightBezelGradient,
  deckMark,
  lensGradient,
  metalGradient,
  roundedPathD,
  screenMask,
  svgDocument,
  round,
} from './svg';

export function buildDesktop(spec: DesktopSpec): BuiltFrame {
  const padding = spec.padding ?? 20;
  const { width: dw, height: dh, radius: bodyRadius } = spec.display;
  const { gap, baseHeight, baseWidth, neckWidth } = spec.stand;
  const W = dw + padding * 2;
  const H = dh + padding * 2 + gap + baseHeight;

  const bx = padding;
  const by = padding;
  const displayBottom = by + dh;
  const baseTop = displayBottom + gap;
  const cx = bx + dw / 2;

  const screen = {
    x: bx + spec.bezel.left,
    y: by + spec.bezel.top,
    width: dw - spec.bezel.left - spec.bezel.right,
    height: dh - spec.bezel.top - spec.chin,
    radius: 7,
  };

  const displayPath = roundedPathD(bx, by, dw, dh, [
    bodyRadius,
    bodyRadius,
    bodyRadius,
    bodyRadius,
  ]);
  const bezelPath = roundedPathD(
    screen.x - spec.bezel.left,
    screen.y - spec.bezel.top,
    screen.width + spec.bezel.left + spec.bezel.right,
    screen.height + spec.bezel.top * 2,
    [
      screen.radius + spec.bezel.top,
      screen.radius + spec.bezel.top,
      screen.radius + spec.bezel.top,
      screen.radius + spec.bezel.top,
    ],
  );

  const neckTop = displayBottom - 12;
  const neckBottom = baseTop + 4;
  const neckPath = roundedPathD(
    cx - neckWidth / 2,
    neckTop,
    neckWidth,
    neckBottom - neckTop,
    [8, 8, 8, 8],
  );

  const defs = [
    metalGradient(),
    metalGradient('metalDark'),
    bezelGradient(),
    lensGradient(),
    lightBezelGradient('bezelLight'),
    screenMask('cut', W, H, screen),
  ].join('');

  const chinMark =
    spec.showMark === false
      ? ''
      : deckMark(
          cx,
          screen.y + screen.height + spec.chin / 2 - 6,
          Math.min(52, spec.chin * 0.42),
          '#0b0c10',
          0.28,
        );

  const camera = cameraMarkup(spec.camera, cx, screen.y - spec.bezel.top / 2);

  const body = [
    // stand
    `<path d="${neckPath}" fill="url(#metalDark)"/>`,
    `<path d="${roundedPathD(cx - baseWidth / 2, baseTop, baseWidth, baseHeight, [
      baseHeight / 2,
      baseHeight / 2,
      baseHeight / 2,
      baseHeight / 2,
    ])}" fill="url(#metal)" stroke="#000000" stroke-opacity="0.18" stroke-width="1"/>`,
    `<path d="${roundedPathD(
      cx - baseWidth / 2 + 6,
      baseTop + baseHeight * 0.62,
      baseWidth - 12,
      baseHeight * 0.3,
      [baseHeight * 0.15, baseHeight * 0.15, baseHeight * 0.15, baseHeight * 0.15],
    )}" fill="#000000" fill-opacity="0.16"/>`,
    // display
    `<g mask="url(#cut)">`,
    `<path d="${displayPath}" fill="url(#metal)"/>`,
    `<path d="${bezelPath}" fill="url(#bezelLight)"/>`,
    `</g>`,
    `<path d="${displayPath}" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1"/>`,
    `<path d="${bezelPath}" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>`,
    screenEdgeMarkup(screen),
    chinMark,
    camera,
  ].join('');

  return { width: W, height: H, screen, svg: svgDocument(W, H, defs, body) };
}

function screenEdgeMarkup(screen: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}): string {
  const path = roundedPathD(screen.x, screen.y, screen.width, screen.height, [
    screen.radius,
    screen.radius,
    screen.radius,
    screen.radius,
  ]);
  return `<path d="${path}" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>`;
}

function cameraMarkup(camera: CameraSpec | undefined, cx: number, cy: number): string {
  if (!camera || camera.type === 'none') return '';
  if (camera.type === 'dot') {
    return [
      `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(camera.radius)}" fill="#05070c" stroke="#2a2e37" stroke-width="0.6"/>`,
      `<circle cx="${round(cx - camera.radius * 0.2)}" cy="${round(cy - camera.radius * 0.2)}" r="${round(
        camera.radius * 0.5,
      )}" fill="url(#lens)"/>`,
    ].join('');
  }
  return '';
}
