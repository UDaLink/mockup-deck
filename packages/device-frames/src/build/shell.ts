import type { CameraSpec, ShellSpec, BuiltFrame } from '../specs/types';
import {
  bezelGradient,
  buttonGradient,
  lensGradient,
  metalGradient,
  roundedPathD,
  screenMask,
  svgDocument,
  round,
} from './svg';

const GLASS_RIM: Record<string, number> = { phone: 5, tablet: 5 };

export function buildShell(spec: ShellSpec): BuiltFrame {
  const padding = spec.padding ?? 12;
  const { width: bw, height: bh, radius: bodyRadius } = spec.body;
  const W = bw + padding * 2;
  const H = bh + padding * 2;
  const bx = padding;
  const by = padding;
  const rim = GLASS_RIM[spec.category] ?? 3;

  const screen = {
    x: bx + spec.screen.x,
    y: by + spec.screen.y,
    width: spec.screen.width,
    height: spec.screen.height,
    radius: spec.screen.radius,
    bottomRadius: spec.screen.bottomRadius,
  };

  const bodyPath = roundedPathD(bx, by, bw, bh, [bodyRadius, bodyRadius, bodyRadius, bodyRadius]);
  const glassPath = roundedPathD(bx + rim, by + rim, bw - rim * 2, bh - rim * 2, [
    bodyRadius - rim,
    bodyRadius - rim,
    bodyRadius - rim,
    bodyRadius - rim,
  ]);

  const defs = [
    metalGradient(),
    bezelGradient(),
    buttonGradient(),
    lensGradient(),
    screenMask('cut', W, H, screen),
  ].join('');

  const buttons = (spec.buttons ?? [])
    .map((button) => {
      const width = button.width ?? 4;
      const x = button.side === 'left' ? bx - width * 0.6 : bx + bw - width * 0.4;
      const y = by + button.y;
      return `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(
        button.height,
      )}" rx="${round(width / 2)}" fill="url(#button)" stroke="#000000" stroke-opacity="0.28"/>`;
    })
    .join('');

  const camera = cameraMarkup(spec.camera, {
    centerX: bx + bw / 2,
    screen,
    topBand: spec.screen.y,
    bodyY: by,
    bezel: rim,
    speaker: Boolean(spec.speaker),
  });

  const home = spec.homeButton
    ? homeButtonMarkup(
        bx + bw / 2,
        by + spec.screen.y + spec.screen.height + (bh - spec.screen.y - spec.screen.height) / 2,
        spec.homeButton.radius,
      )
    : '';

  const speaker = spec.speaker
    ? `<rect x="${round(bx + bw / 2 - 30)}" y="${round(by + spec.screen.y / 2 - 3)}" width="60" height="6" rx="3" fill="#15171d" stroke="#ffffff" stroke-opacity="0.06"/>`
    : '';

  const body = [
    buttons,
    `<g mask="url(#cut)">`,
    `<path d="${bodyPath}" fill="url(#metal)"/>`,
    `<path d="${glassPath}" fill="url(#bezel)"/>`,
    `</g>`,
    `<path d="${bodyPath}" stroke="#ffffff" stroke-opacity="0.16" stroke-width="1"/>`,
    `<path d="${glassPath}" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>`,
    screenEdgeMarkup(screen),
    camera,
    speaker,
    home,
  ].join('');

  return {
    width: W,
    height: H,
    screen,
    svg: svgDocument(W, H, defs, body),
  };
}

function screenEdgeMarkup(screen: {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  bottomRadius?: number;
}): string {
  const path = roundedPathD(screen.x, screen.y, screen.width, screen.height, [
    screen.radius,
    screen.radius,
    screen.bottomRadius ?? screen.radius,
    screen.bottomRadius ?? screen.radius,
  ]);
  return `<path d="${path}" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1"/>`;
}

function cameraMarkup(
  camera: CameraSpec,
  context: {
    centerX: number;
    screen: { x: number; y: number; width: number; height: number };
    topBand: number;
    bodyY: number;
    bezel: number;
    speaker: boolean;
  },
): string {
  if (camera.type === 'none') return '';
  const cx = context.centerX;

  if (camera.type === 'island') {
    const x = cx - camera.width / 2;
    const y = context.screen.y + camera.offsetY;
    const r = camera.height / 2;
    const lensX = cx + camera.width / 2 - camera.height * 0.46;
    const lensY = y + r;
    const lensR = camera.height * 0.3;
    return [
      `<path d="${roundedPathD(x, y, camera.width, camera.height, [r, r, r, r])}" fill="#04050a" stroke="#2a2e37" stroke-width="0.8"/>`,
      `<circle cx="${round(lensX)}" cy="${round(lensY)}" r="${round(lensR)}" fill="url(#lens)" stroke="#0a0e15" stroke-width="1"/>`,
      `<circle cx="${round(lensX - lensR * 0.25)}" cy="${round(lensY - lensR * 0.3)}" r="${round(
        lensR * 0.3,
      )}" fill="#b7d3f5" fill-opacity="0.5"/>`,
      `<circle cx="${round(x + camera.height * 0.5)}" cy="${round(lensY)}" r="1.8" fill="#242833"/>`,
    ].join('');
  }

  if (camera.type === 'notch') {
    const x = cx - camera.width / 2;
    const y = context.screen.y - 1;
    const r = camera.height / 2;
    return `<path d="${roundedPathD(x, y, camera.width, camera.height, [0.01, 0.01, r, r])}" fill="#04050a"/>`;
  }

  if (camera.type === 'punch') {
    const y = context.screen.y + camera.offsetY;
    return [
      `<circle cx="${round(cx)}" cy="${round(y)}" r="${round(camera.radius)}" fill="#04050a" stroke="#20242c" stroke-width="0.8"/>`,
      `<circle cx="${round(cx - camera.radius * 0.2)}" cy="${round(y - camera.radius * 0.2)}" r="${round(
        camera.radius * 0.55,
      )}" fill="url(#lens)"/>`,
      `<circle cx="${round(cx - camera.radius * 0.35)}" cy="${round(y - camera.radius * 0.35)}" r="${round(
        camera.radius * 0.2,
      )}" fill="#cfe3fa" fill-opacity="0.6"/>`,
    ].join('');
  }

  // Dot camera on the black band above the screen.
  const dotX = context.speaker ? cx - 62 : cx;
  const dotY = context.bodyY + context.topBand / 2;
  return [
    `<circle cx="${round(dotX)}" cy="${round(dotY)}" r="${round(camera.radius)}" fill="#05070c" stroke="#2a2e37" stroke-width="0.6"/>`,
    `<circle cx="${round(dotX - camera.radius * 0.2)}" cy="${round(dotY - camera.radius * 0.2)}" r="${round(
      camera.radius * 0.45,
    )}" fill="url(#lens)"/>`,
  ].join('');
}

function homeButtonMarkup(cx: number, cy: number, radius: number): string {
  return [
    `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(radius)}" fill="#08090d" stroke="{{BUTTON}}" stroke-width="2"/>`,
    `<circle cx="${round(cx)}" cy="${round(cy)}" r="${round(radius * 0.82)}" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/>`,
    `<rect x="${round(cx - 6)}" y="${round(cy - 6)}" width="12" height="12" rx="2.5" fill="none" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1.2"/>`,
  ].join('');
}
