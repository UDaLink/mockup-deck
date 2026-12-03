/** Low-level SVG helpers used by the frame compilers. All units are design units. */

export const round = (value: number): number => Number(value.toFixed(2));

export type CornerRadii = readonly [number, number, number, number];

/** SVG path data for a rounded rectangle with independent corner radii. */
export function roundedPathD(
  x: number,
  y: number,
  width: number,
  height: number,
  radii: CornerRadii,
): string {
  const limit = Math.min(width, height) / 2;
  const [tl, tr, br, bl] = radii.map((radius) => Math.max(0.01, Math.min(radius, limit))) as [
    number,
    number,
    number,
    number,
  ];
  const p = (value: number) => round(value);
  return [
    `M ${p(x + tl)} ${p(y)}`,
    `L ${p(x + width - tr)} ${p(y)}`,
    `A ${p(tr)} ${p(tr)} 0 0 1 ${p(x + width)} ${p(y + tr)}`,
    `L ${p(x + width)} ${p(y + height - br)}`,
    `A ${p(br)} ${p(br)} 0 0 1 ${p(x + width - br)} ${p(y + height)}`,
    `L ${p(x + bl)} ${p(y + height)}`,
    `A ${p(bl)} ${p(bl)} 0 0 1 ${p(x)} ${p(y + height - bl)}`,
    `L ${p(x)} ${p(y + tl)}`,
    `A ${p(tl)} ${p(tl)} 0 0 1 ${p(x + tl)} ${p(y)}`,
    'Z',
  ].join(' ');
}

export interface StrokeStyle {
  color: string;
  width?: number;
  opacity?: number;
}

export function linearGradient(
  id: string,
  stops: ReadonlyArray<readonly [number, string]>,
  direction: { x1: number; y1: number; x2: number; y2: number } = {
    x1: 0,
    y1: 0,
    x2: 1,
    y2: 1,
  },
): string {
  const stopsMarkup = stops
    .map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`)
    .join('');
  return `<linearGradient id="${id}" x1="${direction.x1}" y1="${direction.y1}" x2="${direction.x2}" y2="${direction.y2}">${stopsMarkup}</linearGradient>`;
}

export function radialGradient(
  id: string,
  stops: ReadonlyArray<readonly [number, string]>,
  center: { cx: number; cy: number; r: number } = { cx: 0.5, cy: 0.5, r: 0.5 },
): string {
  const stopsMarkup = stops
    .map(([offset, color]) => `<stop offset="${offset}" stop-color="${color}"/>`)
    .join('');
  return `<radialGradient id="${id}" cx="${center.cx}" cy="${center.cy}" r="${center.r}">${stopsMarkup}</radialGradient>`;
}

export function svgDocument(width: number, height: number, defs: string, body: string): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${round(width)}" height="${round(height)}"`,
    ` viewBox="0 0 ${round(width)} ${round(height)}" fill="none" shape-rendering="geometricPrecision">`,
    `<defs>${defs}</defs>`,
    body,
    '</svg>',
  ].join('');
}

export interface ScreenShape {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  bottomRadius?: number;
}

/** Mask that punches the screen cut-out out of the device body. */
export function screenMask(
  id: string,
  canvasWidth: number,
  canvasHeight: number,
  screen: ScreenShape,
): string {
  const bottom = screen.bottomRadius ?? screen.radius;
  const path = roundedPathD(screen.x, screen.y, screen.width, screen.height, [
    screen.radius,
    screen.radius,
    bottom,
    bottom,
  ]);
  return [
    `<mask id="${id}" maskUnits="userSpaceOnUse">`,
    `<rect x="0" y="0" width="${round(canvasWidth)}" height="${round(canvasHeight)}" fill="#ffffff"/>`,
    `<path d="${path}" fill="#000000"/>`,
    '</mask>',
  ].join('');
}

export function metalGradient(id = 'metal'): string {
  return linearGradient(id, [
    [0, '{{BODY_LIGHT}}'],
    [0.38, '{{BODY}}'],
    [0.72, '{{BODY}}'],
    [1, '{{BODY_DARK}}'],
  ]);
}

export function bezelGradient(id = 'bezel'): string {
  return linearGradient(
    id,
    [
      [0, '#191b21'],
      [0.35, '#0d0e13'],
      [1, '#04050a'],
    ],
    { x1: 0, y1: 0, x2: 0.6, y2: 1 },
  );
}

/** Light bezel used by all-in-one desktops (iMac-style white glass). */
export function lightBezelGradient(id = 'bezel'): string {
  return linearGradient(
    id,
    [
      [0, '#fbfbfc'],
      [0.5, '#eceef1'],
      [1, '#d3d7dd'],
    ],
    { x1: 0, y1: 0, x2: 0.4, y2: 1 },
  );
}

export function buttonGradient(id = 'button'): string {
  return linearGradient(id, [
    [0, '{{BUTTON}}'],
    [0.5, '{{BODY_DARK}}'],
    [1, '{{BUTTON}}'],
  ]);
}

export function lensGradient(id = 'lens'): string {
  return radialGradient(
    id,
    [
      [0, '#7fa6d8'],
      [0.4, '#33507a'],
      [0.75, '#101a2c'],
      [1, '#05070c'],
    ],
    { cx: 0.35, cy: 0.3, r: 0.9 },
  );
}

/** Text-free wordmark used on device chins: three stacked "deck" bars. */
export function deckMark(
  cx: number,
  cy: number,
  size: number,
  color: string,
  opacity = 0.32,
): string {
  const unit = size / 3;
  const w = size;
  const h = unit * 0.62;
  const parts = [0, 1, 2].map((index) => {
    const y = cy - size / 2 + index * unit * 1.02;
    return `<rect x="${round(cx - w / 2)}" y="${round(y)}" width="${round(w)}" height="${round(
      h,
    )}" rx="${round(h / 2)}" fill="${color}" fill-opacity="${opacity}"/>`;
  });
  return parts.join('');
}
