import type { BrowserSpec, BuiltFrame } from '../specs/types';
import { linearGradient, roundedPathD, screenMask, svgDocument, round } from './svg';

const ACCENT: Record<BrowserSpec['skin'], string> = {
  chrome: '#1a73e8',
  safari: '#0071e3',
  firefox: '#ff7139',
  edge: '#0f6cbd',
};

export function buildBrowser(spec: BrowserSpec): BuiltFrame {
  const padding = spec.padding ?? 14;
  const { width: bw, height: bh, radius } = spec.body;
  const W = bw + padding * 2;
  const H = bh + padding * 2;
  const bx = padding;
  const by = padding;
  const toolbar = spec.toolbarHeight;

  const windowPath = roundedPathD(bx, by, bw, bh, [radius, radius, radius, radius]);
  const screen = {
    x: bx + 1,
    y: by + toolbar,
    width: bw - 2,
    height: bh - toolbar - 1,
    radius: 0,
    bottomRadius: radius - 1,
  };

  const defs = [
    linearGradient(
      'chrome',
      [
        [0, '{{CHROME_BG}}'],
        [1, '{{CHROME_BG2}}'],
      ],
      { x1: 0, y1: 0, x2: 0, y2: 1 },
    ),
    screenMask('cut', W, H, screen),
  ].join('');

  const body = [
    `<g mask="url(#cut)">`,
    `<path d="${windowPath}" fill="url(#chrome)"/>`,
    `<path d="${windowPath}" fill="#000000" fill-opacity="0.02"/>`,
    `</g>`,
    `<path d="${windowPath}" stroke="{{BORDER}}" stroke-width="1"/>`,
    `<path d="${windowPath}" stroke="#ffffff" stroke-opacity="0.1" stroke-width="1"/>`,
    divider(bx, by + toolbar, bw),
    spec.skin === 'safari' ? safariToolbar(bx, by, bw) : tabbedToolbar(spec, bx, by, bw),
    screenEdgeMarkup(screen),
  ].join('');

  return { width: W, height: H, screen, svg: svgDocument(W, H, defs, body) };
}

function divider(bx: number, y: number, width: number): string {
  return `<rect x="${round(bx + 1)}" y="${round(y)}" width="${round(width - 2)}" height="1" fill="{{BORDER}}" fill-opacity="0.7"/>`;
}

function trafficLights(bx: number, by: number, cy: number): string {
  const colors = ['#ff5f57', '#febc2e', '#28c840'];
  return colors
    .map((color, index) => {
      const cx = bx + 20 + index * 16;
      return `<circle cx="${round(cx)}" cy="${round(cy)}" r="5.6" fill="${color}"/><circle cx="${round(
        cx - 1.4,
      )}" cy="${round(cy - 1.6)}" r="1.1" fill="#ffffff" fill-opacity="0.35"/>`;
    })
    .join('');
}

function tabbedToolbar(spec: BrowserSpec, bx: number, by: number, bw: number): string {
  const accent = ACCENT[spec.skin];
  const tabTop = by + 8;
  const activeX = bx + 96;
  const activeW = 220;
  const activeH = 36;
  const parts: string[] = [
    trafficLights(bx, by, by + 26),
    // inactive tab behind the active one
    `<path d="${roundedPathD(activeX + activeW + 6, by + 10, 170, 32, [9, 9, 0, 0])}" fill="{{CHROME_BG}}" fill-opacity="0.55" stroke="{{BORDER}}" stroke-opacity="0.45" stroke-width="1"/>`,
    `<rect x="${round(activeX + activeW + 20)}" y="${round(by + 21)}" width="9" height="9" rx="2" fill="{{ICON}}" fill-opacity="0.5"/>`,
    `<rect x="${round(activeX + activeW + 34)}" y="${round(by + 22)}" width="86" height="7" rx="3.5" fill="{{ICON}}" fill-opacity="0.35"/>`,
    // active tab
    `<path d="${roundedPathD(activeX, tabTop, activeW, activeH, [9, 9, 0, 0])}" fill="{{TAB_BG}}" stroke="{{BORDER}}" stroke-opacity="0.5" stroke-width="1"/>`,
    `<rect x="${round(activeX + 14)}" y="${round(by + 19)}" width="15" height="15" rx="4" fill="{{ICON}}" fill-opacity="0.55"/>`,
    `<rect x="${round(activeX + 38)}" y="${round(by + 23)}" width="104" height="8" rx="4" fill="{{TEXT}}" fill-opacity="0.75"/>`,
    `<path d="M ${round(activeX + activeW - 22)} ${round(by + 23)} l 6 6 l -6 6" stroke="{{ICON}}" stroke-opacity="0.6" stroke-width="1.4"/>`,
    // new tab button
    `<circle cx="${round(activeX + activeW + 196)}" cy="${round(by + 26)}" r="8" stroke="{{ICON}}" stroke-opacity="0.45" stroke-width="1.2"/>`,
    `<path d="M ${round(activeX + activeW + 196)} ${round(by + 22)} v 8 M ${round(
      activeX + activeW + 192,
    )} ${round(by + 26)} h 8" stroke="{{ICON}}" stroke-opacity="0.6" stroke-width="1.2"/>`,
    // second row: navigation
    navChevron(bx + 26, by + 62, 'left'),
    navChevron(bx + 50, by + 62, 'right'),
    `<path d="M ${round(bx + 78)} ${round(by + 56)} a 5.4 5.4 0 1 0 1 3.2" stroke="{{ICON}}" stroke-opacity="0.6" stroke-width="1.3"/>`,
    `<path d="M ${round(bx + 82)} ${round(by + 56)} l 3 -1.6 v 3.2 z" fill="{{ICON}}" fill-opacity="0.6"/>`,
    addressPill(bx + 100, by + 48, bw - 260, 30, spec.skin === 'edge' ? accent : null),
    // right icons
    `<path d="M ${round(bx + bw - 92)} ${round(by + 55)} l 5 5 5 -5" stroke="{{ICON}}" stroke-opacity="0.55" stroke-width="1.2"/>`,
    `<circle cx="${round(bx + bw - 62)}" cy="${round(by + 63)}" r="10" fill="{{ICON}}" fill-opacity="0.18"/>`,
    `<circle cx="${round(bx + bw - 62)}" cy="${round(by + 59)}" r="3.4" fill="{{ICON}}" fill-opacity="0.6"/>`,
    `<path d="M ${round(bx + bw - 69)} ${round(by + 69)} a 7 7 0 0 1 14 0" fill="{{ICON}}" fill-opacity="0.6"/>`,
    `<circle cx="${round(bx + bw - 30)}" cy="${round(by + 63)}" r="1.6" fill="{{ICON}}" fill-opacity="0.6"/><circle cx="${round(
      bx + bw - 30,
    )}" cy="${round(by + 68)}" r="1.6" fill="{{ICON}}" fill-opacity="0.6"/><circle cx="${round(bx + bw - 30)}" cy="${round(
      by + 73,
    )}" r="1.6" fill="{{ICON}}" fill-opacity="0.6"/>`,
  ];

  if (spec.skin === 'firefox') {
    parts.push(
      `<rect x="${round(activeX)}" y="${round(tabTop + activeH - 2)}" width="${activeW}" height="2" fill="${accent}" fill-opacity="0.85"/>`,
    );
  }
  if (spec.skin === 'edge') {
    parts.push(
      `<circle cx="${round(bx + 112)}" cy="${round(by + 63)}" r="1.6" fill="${accent}" fill-opacity="0.7"/>`,
    );
  }

  return parts.join('');
}

function safariToolbar(bx: number, by: number, bw: number): string {
  const cy = by + 34;
  const pillW = Math.min(560, bw * 0.42);
  const pillX = bx + (bw - pillW) / 2;
  return [
    trafficLights(bx, by, cy),
    // sidebar toggle
    `<rect x="${round(bx + 82)}" y="${round(cy - 10)}" width="20" height="20" rx="4" stroke="{{ICON}}" stroke-opacity="0.45" stroke-width="1.1"/>`,
    `<path d="M ${round(bx + 86)} ${round(cy - 10)} v 20" stroke="{{ICON}}" stroke-opacity="0.35" stroke-width="1"/>`,
    navChevron(bx + 122, cy, 'left'),
    navChevron(bx + 146, cy, 'right'),
    addressPill(pillX, cy - 15, pillW, 30, '#0071e3', true),
    // share + tabs
    `<path d="M ${round(bx + bw - 92)} ${round(cy - 4)} v -7 h 9 v 7 M ${round(
      bx + bw - 88,
    )} ${round(cy - 2)} h 10" stroke="{{ICON}}" stroke-opacity="0.55" stroke-width="1.2"/>`,
    `<rect x="${round(bx + bw - 56)}" y="${round(cy - 9)}" width="16" height="16" rx="3" stroke="{{ICON}}" stroke-opacity="0.5" stroke-width="1.1"/>`,
    `<rect x="${round(bx + bw - 49)}" y="${round(cy - 6)}" width="16" height="16" rx="3" fill="{{CHROME_BG}}" stroke="{{ICON}}" stroke-opacity="0.5" stroke-width="1.1"/>`,
  ].join('');
}

function navChevron(cx: number, cy: number, direction: 'left' | 'right'): string {
  const sign = direction === 'left' ? -1 : 1;
  return `<path d="M ${round(cx + sign * 3)} ${round(cy - 5)} l ${sign * -6} 5 l ${sign * 6} 5" stroke="{{ICON}}" stroke-opacity="0.45" stroke-width="1.4"/>`;
}

function addressPill(
  x: number,
  y: number,
  width: number,
  height: number,
  accent: string | null,
  safari = false,
): string {
  const cy = y + height / 2;
  const parts = [
    `<rect x="${round(x)}" y="${round(y)}" width="${round(width)}" height="${round(
      height,
    )}" rx="${round(height / 2)}" fill="{{FIELD_BG}}" stroke="{{FIELD_BORDER}}" stroke-width="1"/>`,
    `<rect x="${round(x + 14)}" y="${round(cy - 4)}" width="7" height="8" rx="2" fill="{{ICON}}" fill-opacity="0.45"/>`,
    `<rect x="${round(x + 18)}" y="${round(cy - 8)}" width="5" height="6" rx="2.5" fill="none" stroke="{{ICON}}" stroke-opacity="0.45" stroke-width="1"/>`,
    `<rect x="${round(x + 34)}" y="${round(cy - 3)}" width="${round(width * 0.3)}" height="7" rx="3.5" fill="{{TEXT}}" fill-opacity="0.6"/>`,
    `<rect x="${round(x + 40 + width * 0.3)}" y="${round(cy - 3)}" width="${round(width * 0.14)}" height="7" rx="3.5" fill="{{ICON}}" fill-opacity="0.35"/>`,
  ];
  if (safari) {
    parts.push(
      `<rect x="${round(x + width - 46)}" y="${round(cy - 6)}" width="10" height="12" rx="2" stroke="{{ICON}}" stroke-opacity="0.45" stroke-width="1"/>`,
      `<rect x="${round(x + width - 30)}" y="${round(cy - 6)}" width="16" height="12" rx="2" fill="{{ICON}}" fill-opacity="0.12"/>`,
    );
  }
  if (accent) {
    parts.push(
      `<circle cx="${round(x + width - 20)}" cy="${round(cy)}" r="4" fill="${accent}" fill-opacity="0.9"/>`,
    );
  }
  return parts.join('');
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
  return `<path d="${path}" stroke="#ffffff" stroke-opacity="0.07" stroke-width="1"/>`;
}
