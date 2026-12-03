import type { FrameColor, FrameDefinition } from '../scene/types';

const TOKEN_PATTERN = /\{\{\s*([\w-]+)\s*\}\}/g;

/** Substitutes `{{token}}` placeholders in a frame SVG template. */
export function applyFrameTokens(template: string, tokens: Record<string, string>): string {
  return template.replace(TOKEN_PATTERN, (match, token: string) => tokens[token] ?? match);
}

export function resolveFrameColor(frame: FrameDefinition, colorId: string): FrameColor {
  return frame.colors.find((color) => color.id === colorId) ?? frame.colors[0] ?? FALLBACK_COLOR;
}

export const FALLBACK_COLOR: FrameColor = {
  id: 'default',
  label: { en: 'Default', zh: '默认' },
  swatch: '#8a8f98',
  tokens: {
    BODY_LIGHT: '#c8ccd4',
    BODY: '#9aa0aa',
    BODY_DARK: '#5d636d',
    EDGE: '#ffffff',
  },
};

export function buildFrameSvg(frame: FrameDefinition, colorId: string): string {
  const color = resolveFrameColor(frame, colorId);
  return applyFrameTokens(frame.svg, color.tokens);
}
