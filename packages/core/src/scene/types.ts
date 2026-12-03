/**
 * Scene model shared by the editor, the renderer and project files.
 *
 * Everything here is plain serialisable data — no DOM, no React, no chrome.*.
 * Coordinates are expressed in *canvas units* (the logical design pixels of the
 * composition); the renderer multiplies them by an export scale.
 */

export const SCENE_VERSION = 1 as const;

export interface LocalizedLabel {
  en: string;
  zh: string;
}

export type FrameCategory = 'browser' | 'laptop' | 'desktop' | 'phone' | 'tablet';

/** How a screenshot fills the device screen. */
export type ScreenFit = 'cover' | 'contain' | 'stretch';

export interface FrameColor {
  id: string;
  label: LocalizedLabel;
  /** A CSS colour used for the swatch in the editor. */
  swatch: string;
  /** Values substituted into the SVG template's `{{token}}` placeholders. */
  tokens: Record<string, string>;
}

/** Screen cut-out geometry, in the frame's own design units. */
export interface ScreenRect {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  /** Optional separate radius for the bottom corners (browser content areas). */
  bottomRadius?: number;
}

export interface FrameDefinition {
  id: string;
  label: LocalizedLabel;
  category: FrameCategory;
  /** Design-unit width of the full device artwork. */
  width: number;
  /** Design-unit height of the full device artwork. */
  height: number;
  screen: ScreenRect;
  colors: readonly FrameColor[];
  /** SVG markup in the same coordinate space as `width`/`height`, with {{token}} placeholders. */
  svg: string;
  keywords?: readonly string[];
}

export interface FrameCatalog {
  get(id: string): FrameDefinition | undefined;
  list(): readonly FrameDefinition[];
}

export interface SolidBackground {
  type: 'solid';
  color: string;
}

export interface LinearGradientBackground {
  type: 'linear-gradient';
  from: string;
  to: string;
  /** Degrees. 0° goes left → right, 90° goes top → bottom. */
  angle: number;
}

export interface ImageBackground {
  type: 'image';
  assetId: string;
  fit: 'cover' | 'contain';
  blur: number;
  opacity: number;
}

export interface TransparentBackground {
  type: 'transparent';
}

export type SceneBackground =
  SolidBackground | LinearGradientBackground | ImageBackground | TransparentBackground;

export interface DeviceShadow {
  enabled: boolean;
  /** Blur radius in canvas units. */
  blur: number;
  /** Vertical offset in canvas units. */
  offsetY: number;
  opacity: number;
}

export interface DeviceLayer {
  id: string;
  /** Optional user-facing layer name. */
  name?: string;
  frameId: string;
  colorId: string;
  /** Asset id of the screenshot, or null for an empty screen. */
  assetId: string | null;
  /** Centre of the device, in canvas units. */
  x: number;
  y: number;
  /** Full device width in canvas units; height derives from the frame aspect. */
  width: number;
  /** Degrees, clockwise. */
  rotation: number;
  opacity: number;
  screenFit: ScreenFit;
  shadow: DeviceShadow;
  visible: boolean;
}

export interface SceneCanvas {
  width: number;
  height: number;
  background: SceneBackground;
}

export interface Scene {
  version: typeof SCENE_VERSION;
  canvas: SceneCanvas;
  devices: DeviceLayer[];
}

export interface CanvasPreset {
  id: string;
  label: LocalizedLabel;
  width: number;
  height: number;
  hint?: LocalizedLabel;
}

export const DEFAULT_DEVICE_SHADOW: DeviceShadow = {
  enabled: true,
  blur: 56,
  offsetY: 26,
  opacity: 0.32,
};

export const MIN_CANVAS_SIZE = 64;
export const MAX_CANVAS_SIZE = 8192;
export const MIN_DEVICE_WIDTH = 40;
export const MAX_DEVICE_WIDTH = 6400;
export const MAX_EXPORT_PIXELS = 67_108_864; // 8192 × 8192 safety ceiling
