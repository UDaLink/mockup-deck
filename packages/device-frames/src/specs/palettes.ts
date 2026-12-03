import type { FrameColor } from '@mockup-deck/core';

type MetalTriplet = readonly [light: string, mid: string, dark: string, button?: string];

export function metalColor(
  id: string,
  en: string,
  zh: string,
  swatch: string,
  triplet: MetalTriplet,
): FrameColor {
  const [light, mid, dark, button] = triplet;
  return {
    id,
    label: { en, zh },
    swatch,
    tokens: {
      BODY_LIGHT: light,
      BODY: mid,
      BODY_DARK: dark,
      BUTTON: button ?? dark,
    },
  };
}

export function browserColor(id: 'light' | 'dark', tokens: Record<string, string>): FrameColor {
  return {
    id,
    label: id === 'light' ? { en: 'Light', zh: '浅色' } : { en: 'Dark', zh: '深色' },
    swatch: tokens.CHROME_BG ?? (id === 'light' ? '#f1f3f4' : '#202124'),
    tokens,
  };
}

/** Token set for light and dark browser chrome, tinted per skin. */
export function browserTokens(
  variant: 'light' | 'dark',
  tint: { light: string; dark: string },
): Record<string, string> {
  if (variant === 'light') {
    return {
      CHROME_BG: tint.light,
      CHROME_BG2: '#e7e9ed',
      TAB_BG: '#ffffff',
      FIELD_BG: '#ffffff',
      FIELD_BORDER: '#d5d8dd',
      ICON: '#5f6368',
      TEXT: '#202124',
      BORDER: '#c9ced6',
    };
  }
  return {
    CHROME_BG: tint.dark,
    CHROME_BG2: '#2a2c31',
    TAB_BG: '#35373c',
    FIELD_BG: '#3c4043',
    FIELD_BORDER: '#4b4f55',
    ICON: '#bdc1c6',
    TEXT: '#e8eaed',
    BORDER: '#141518',
  };
}

export const SILVER = ['#f5f6f8', '#dcdfe4', '#aeb3bb', '#b9bec7'] as const;
export const SPACE_GRAY = ['#8f939b', '#676c74', '#41454c', '#4d5259'] as const;
export const MIDNIGHT = ['#454b58', '#262b36', '#12161e', '#1b202a'] as const;
export const STARLIGHT = ['#f6f1e7', '#e7dfd1', '#c6bdac', '#d3cbba'] as const;

export const TITANIUM_NATURAL = ['#e6e1d9', '#d0cac0', '#a8a198', '#b5afa5'] as const;
export const TITANIUM_BLUE = ['#ccd5e0', '#a3afbd', '#6f7c8a', '#82909e'] as const;
export const TITANIUM_BLACK = ['#5a5c63', '#3b3d43', '#1f2025', '#2b2d33'] as const;

export const SE_MIDNIGHT = ['#43464e', '#292b31', '#141519', '#1e2025'] as const;
export const SE_STARLIGHT = ['#f3eee5', '#e3dccf', '#c3baa9', '#d0c8b8'] as const;

export const PIXEL_PORCELAIN = ['#f1eee8', '#dedad2', '#b5b0a7', '#c2bdb4'] as const;
export const PIXEL_OBSIDIAN = ['#3d3e42', '#26272b', '#111214', '#1c1d20'] as const;
export const PIXEL_BAY = ['#c2dbea', '#9bbfd5', '#6a8fa6', '#7fa7be'] as const;

export const GALAXY_GRAPHITE = ['#5b5d62', '#3e4045', '#232428', '#2f3136'] as const;
export const GALAXY_VIOLET = ['#d0cbe0', '#aaa3c3', '#7c7599', '#8d86aa'] as const;

export const IMAC_SILVER = ['#f3f4f6', '#dfe2e7', '#b9bec6', '#c6cbd3'] as const;
export const IMAC_BLUE = ['#c9dcea', '#a8c2d6', '#7f9db3', '#93b0c5'] as const;
export const IMAC_PINK = ['#f0d3d8', '#dfb6bf', '#c293a0', '#d0a5af'] as const;
