import type { CanvasPreset, LocalizedLabel, Scene } from './types';

const label = (en: string, zh: string): LocalizedLabel => ({ en, zh });

export const CANVAS_PRESETS: readonly CanvasPreset[] = [
  { id: 'square', label: label('Square', '正方形'), width: 1080, height: 1080 },
  { id: 'portrait', label: label('Portrait 4:5', '竖版 4:5'), width: 1080, height: 1350 },
  { id: 'story', label: label('Story 9:16', '竖屏 9:16'), width: 1080, height: 1920 },
  { id: 'wide', label: label('Widescreen 16:9', '宽屏 16:9'), width: 1920, height: 1080 },
  { id: 'desktop', label: label('Desktop 16:10', '桌面 16:10'), width: 1600, height: 1000 },
  {
    id: 'chrome-store',
    label: label('Chrome Web Store', 'Chrome 商店'),
    width: 1280,
    height: 800,
    hint: label('1280 × 800 screenshot', '1280 × 800 截图规格'),
  },
  {
    id: 'app-store',
    label: label('App Store 6.9"', 'App Store 6.9 英寸'),
    width: 1290,
    height: 2796,
    hint: label('iPhone 6.9" portrait', 'iPhone 6.9 英寸竖屏'),
  },
  {
    id: 'twitter',
    label: label('Social 1600 × 900', '社交图 1600 × 900'),
    width: 1600,
    height: 900,
  },
];

export function getPreset(id: string): CanvasPreset | undefined {
  return CANVAS_PRESETS.find((preset) => preset.id === id);
}

/** Suggests the closest preset for a canvas, if any. */
export function findPresetForSize(width: number, height: number): CanvasPreset | undefined {
  return CANVAS_PRESETS.find((preset) => preset.width === width && preset.height === height);
}

/** Default canvas used when the editor starts without a capture. */
export function defaultCanvas(): Scene['canvas'] {
  return {
    width: 1600,
    height: 1000,
    background: {
      type: 'linear-gradient',
      from: '#f7f8fc',
      to: '#e3e7f2',
      angle: 135,
    },
  };
}
