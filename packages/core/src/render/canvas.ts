/** Canvas helpers shared by the renderer. Pure functions, unit-testable. */

export interface GradientGeometry {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/**
 * Endpoints of a linear gradient that covers the whole rectangle.
 * Angle 0° runs left → right; 90° runs top → bottom (matching the editor UI).
 */
export function linearGradientGeometry(
  width: number,
  height: number,
  angleDeg: number,
): GradientGeometry {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const length = Math.abs(width * dx) + Math.abs(height * dy);
  const cx = width / 2;
  const cy = height / 2;
  return {
    x0: cx - (dx * length) / 2,
    y0: cy - (dy * length) / 2,
    x1: cx + (dx * length) / 2,
    y1: cy + (dy * length) / 2,
  };
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

/** Rounded rectangle with independent corner radii: top-left, top-right, bottom-right, bottom-left. */
export function roundRectPathWithRadii(
  ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radii: readonly [number, number, number, number],
): void {
  const limit = Math.min(width, height) / 2;
  const [tl, tr, br, bl] = radii.map((r) => Math.max(0, Math.min(r, limit))) as [
    number,
    number,
    number,
    number,
  ];
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + width - tr, y);
  ctx.arcTo(x + width, y, x + width, y + tr, tr);
  ctx.lineTo(x + width, y + height - br);
  ctx.arcTo(x + width, y + height, x + width - br, y + height, br);
  ctx.lineTo(x + bl, y + height);
  ctx.arcTo(x, y + height, x, y + height - bl, bl);
  ctx.lineTo(x, y + tl);
  ctx.arcTo(x, y, x + tl, y, tl);
  ctx.closePath();
}

export interface FitRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Computes the destination rectangle for an image inside a viewport. */
export function fitImageRect(
  imageWidth: number,
  imageHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  mode: 'cover' | 'contain' | 'stretch',
  offsetX = 0,
  offsetY = 0,
): FitRect {
  if (imageWidth <= 0 || imageHeight <= 0) {
    return { x: offsetX, y: offsetY, width: viewportWidth, height: viewportHeight };
  }
  if (mode === 'stretch') {
    return { x: offsetX, y: offsetY, width: viewportWidth, height: viewportHeight };
  }
  const scale =
    mode === 'cover'
      ? Math.max(viewportWidth / imageWidth, viewportHeight / imageHeight)
      : Math.min(viewportWidth / imageWidth, viewportHeight / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    x: offsetX + (viewportWidth - width) / 2,
    y: offsetY + (viewportHeight - height) / 2,
    width,
    height,
  };
}
