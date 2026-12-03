import type {
  FrameCatalog,
  FrameCategory,
  FrameColor,
  FrameDefinition,
  LocalizedLabel,
  ScreenRect,
} from '@mockup-deck/core';
import { GENERATED_FRAMES } from './generated/frames';

export class DeviceFrameCatalog implements FrameCatalog {
  private readonly frames: readonly FrameDefinition[];
  private readonly index: Map<string, FrameDefinition>;

  constructor(frames: readonly FrameDefinition[] = GENERATED_FRAMES) {
    this.frames = [...frames];
    this.index = new Map(this.frames.map((frame) => [frame.id, frame]));
  }

  get(id: string): FrameDefinition | undefined {
    return this.index.get(id);
  }

  list(): readonly FrameDefinition[] {
    return this.frames;
  }

  /** Returns a new catalog that also serves user-imported frames. */
  withExtra(extra: readonly FrameDefinition[]): DeviceFrameCatalog {
    const merged = new Map(this.index);
    for (const frame of extra) merged.set(frame.id, frame);
    return new DeviceFrameCatalog([...merged.values()]);
  }

  byCategory(category: FrameCategory | 'all'): readonly FrameDefinition[] {
    if (category === 'all') return this.frames;
    return this.frames.filter((frame) => frame.category === category);
  }

  search(query: string): readonly FrameDefinition[] {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return this.frames;
    return this.frames.filter((frame) => {
      const haystack = [
        frame.id,
        frame.label.en,
        frame.label.zh,
        frame.category,
        ...(frame.keywords ?? []),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }
}

export const builtInFrames: readonly FrameDefinition[] = GENERATED_FRAMES;
export const frameCatalog = new DeviceFrameCatalog();

export const FRAME_CATEGORIES: ReadonlyArray<{ id: FrameCategory | 'all'; label: LocalizedLabel }> =
  [
    { id: 'all', label: { en: 'All frames', zh: '全部边框' } },
    { id: 'browser', label: { en: 'Browsers', zh: '浏览器' } },
    { id: 'laptop', label: { en: 'Laptops', zh: '笔记本' } },
    { id: 'desktop', label: { en: 'Desktops', zh: '台式机' } },
    { id: 'phone', label: { en: 'Phones', zh: '手机' } },
    { id: 'tablet', label: { en: 'Tablets', zh: '平板' } },
  ];

export const FRAME_PACK_FORMAT = 'mockup-deck.frames' as const;
export const MAX_IMPORTED_FRAMES = 100;

export interface FramePack {
  format: typeof FRAME_PACK_FORMAT;
  version: 1;
  frames: FrameDefinition[];
}

/** Validates a user-supplied frame pack (`*.frames.json`). */
export function parseFramePack(input: unknown): FrameDefinition[] {
  if (typeof input !== 'object' || input === null) throw new Error('Frame pack must be an object');
  const pack = input as Record<string, unknown>;
  if (pack.format !== FRAME_PACK_FORMAT) throw new Error('Not a MockupDeck frame pack');
  if (!Array.isArray(pack.frames)) throw new Error('frames must be an array');
  if (pack.frames.length > MAX_IMPORTED_FRAMES) {
    throw new Error(`A frame pack can contain at most ${MAX_IMPORTED_FRAMES} frames`);
  }

  const seen = new Set<string>();
  return pack.frames.map((entry, index) => {
    if (typeof entry !== 'object' || entry === null) throw new Error(`frames[${index}] is invalid`);
    const frame = entry as Record<string, unknown>;
    if (typeof frame.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/i.test(frame.id)) {
      throw new Error(`frames[${index}].id must be a slug`);
    }
    if (seen.has(frame.id)) throw new Error(`Duplicate frame id "${frame.id}"`);
    seen.add(frame.id);
    if (!isLabel(frame.label)) throw new Error(`frames[${index}].label is invalid`);
    if (!isCategory(frame.category)) throw new Error(`frames[${index}].category is invalid`);
    if (!isPositive(frame.width) || !isPositive(frame.height)) {
      throw new Error(`frames[${index}] has invalid dimensions`);
    }
    if (!isScreen(frame.screen)) throw new Error(`frames[${index}].screen is invalid`);
    if (!Array.isArray(frame.colors) || frame.colors.length === 0) {
      throw new Error(`frames[${index}].colors must not be empty`);
    }
    const colors = frame.colors.map((color) => parseColor(color, index));
    if (typeof frame.svg !== 'string' || !frame.svg.trimStart().startsWith('<svg')) {
      throw new Error(`frames[${index}].svg must be an SVG document`);
    }
    return {
      id: frame.id,
      label: frame.label,
      category: frame.category,
      width: frame.width,
      height: frame.height,
      screen: frame.screen,
      colors,
      svg: frame.svg,
      keywords: Array.isArray(frame.keywords)
        ? frame.keywords.filter((keyword): keyword is string => typeof keyword === 'string')
        : undefined,
    };
  });
}

const isPositive = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0;

const isLabel = (value: unknown): value is LocalizedLabel => {
  if (typeof value !== 'object' || value === null) return false;
  const label = value as Record<string, unknown>;
  return typeof label.en === 'string' && typeof label.zh === 'string';
};

const CATEGORIES = new Set<FrameCategory>(['browser', 'laptop', 'desktop', 'phone', 'tablet']);

const isCategory = (value: unknown): value is FrameCategory =>
  typeof value === 'string' && CATEGORIES.has(value as FrameCategory);

const isScreen = (value: unknown): value is ScreenRect => {
  if (typeof value !== 'object' || value === null) return false;
  const screen = value as Record<string, unknown>;
  return (
    isPositive(screen.width) &&
    isPositive(screen.height) &&
    typeof screen.x === 'number' &&
    typeof screen.y === 'number' &&
    typeof screen.radius === 'number'
  );
};

function parseColor(value: unknown, frameIndex: number): FrameColor {
  if (typeof value !== 'object' || value === null) {
    throw new Error(`frames[${frameIndex}].colors entries must be objects`);
  }
  const color = value as Record<string, unknown>;
  if (typeof color.id !== 'string' || !color.id) {
    throw new Error(`frames[${frameIndex}] colour missing id`);
  }
  if (!isLabel(color.label)) throw new Error(`frames[${frameIndex}] colour label invalid`);
  if (typeof color.swatch !== 'string')
    throw new Error(`frames[${frameIndex}] colour swatch invalid`);
  if (typeof color.tokens !== 'object' || color.tokens === null) {
    throw new Error(`frames[${frameIndex}] colour tokens invalid`);
  }
  const tokens: Record<string, string> = {};
  for (const [key, token] of Object.entries(color.tokens)) {
    if (typeof token !== 'string')
      throw new Error(`frames[${frameIndex}] token ${key} is not a string`);
    tokens[key] = token;
  }
  return { id: color.id, label: color.label, swatch: color.swatch, tokens };
}
