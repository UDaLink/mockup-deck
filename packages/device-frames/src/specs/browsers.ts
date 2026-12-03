import type { FrameSpec } from './types';
import { browserColor, browserTokens } from './palettes';

interface BrowserDefinition {
  id: string;
  label: { en: string; zh: string };
  skin: 'chrome' | 'safari' | 'firefox' | 'edge';
  toolbarHeight: number;
  tint: { light: string; dark: string };
  body: { width: number; height: number; radius: number };
  keywords: string[];
}

const DEFINITIONS: readonly BrowserDefinition[] = [
  {
    id: 'browser-chrome',
    label: { en: 'Chrome window', zh: 'Chrome 浏览器窗口' },
    skin: 'chrome',
    toolbarHeight: 86,
    tint: { light: '#f1f3f4', dark: '#202124' },
    body: { width: 1440, height: 900, radius: 12 },
    keywords: ['chrome', 'google', 'browser', 'window', 'web'],
  },
  {
    id: 'browser-safari',
    label: { en: 'Safari window', zh: 'Safari 浏览器窗口' },
    skin: 'safari',
    toolbarHeight: 66,
    tint: { light: '#f5f5f7', dark: '#1e1f22' },
    body: { width: 1440, height: 900, radius: 12 },
    keywords: ['safari', 'apple', 'browser', 'window', 'web'],
  },
  {
    id: 'browser-firefox',
    label: { en: 'Firefox window', zh: 'Firefox 浏览器窗口' },
    skin: 'firefox',
    toolbarHeight: 84,
    tint: { light: '#f7f7fa', dark: '#1f2022' },
    body: { width: 1440, height: 900, radius: 12 },
    keywords: ['firefox', 'mozilla', 'browser', 'window', 'web'],
  },
  {
    id: 'browser-edge',
    label: { en: 'Edge window', zh: 'Edge 浏览器窗口' },
    skin: 'edge',
    toolbarHeight: 84,
    tint: { light: '#f5f6f8', dark: '#1b1c1f' },
    body: { width: 1440, height: 900, radius: 12 },
    keywords: ['edge', 'microsoft', 'browser', 'window', 'web'],
  },
];

export const BROWSER_SPECS: readonly FrameSpec[] = DEFINITIONS.map((definition) => ({
  id: definition.id,
  label: definition.label,
  category: 'browser',
  kind: 'browser',
  skin: definition.skin,
  body: definition.body,
  toolbarHeight: definition.toolbarHeight,
  colors: [
    browserColor('light', browserTokens('light', definition.tint)),
    browserColor('dark', browserTokens('dark', definition.tint)),
  ],
  keywords: definition.keywords,
  padding: 14,
}));
