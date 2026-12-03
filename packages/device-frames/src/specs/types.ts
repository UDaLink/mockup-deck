import type { FrameCategory, FrameColor, LocalizedLabel, ScreenRect } from '@mockup-deck/core';

export interface BuiltFrame {
  width: number;
  height: number;
  screen: ScreenRect;
  svg: string;
}

export interface FrameSpecBase {
  id: string;
  label: LocalizedLabel;
  category: FrameCategory;
  colors: readonly FrameColor[];
  keywords?: readonly string[];
  /** Transparent margin around the artwork so drop shadows are not clipped. */
  padding?: number;
}

export type CameraSpec =
  | { type: 'island'; width: number; height: number; offsetY: number }
  | { type: 'notch'; width: number; height: number }
  | { type: 'punch'; radius: number; offsetY: number }
  | { type: 'dot'; radius: number }
  | { type: 'none' };

export interface SideButtonSpec {
  side: 'left' | 'right';
  /** Offset from the body's top edge. */
  y: number;
  height: number;
  width?: number;
}

export interface ShellSpec extends FrameSpecBase {
  kind: 'shell';
  body: { width: number; height: number; radius: number };
  screen: ScreenRect;
  /** Bezel thickness around the screen. */
  bezel: number;
  camera: CameraSpec;
  homeButton?: { radius: number };
  speaker?: boolean;
  buttons?: readonly SideButtonSpec[];
  /** Draw a thin seam above the chin (laptops). */
  chinSeam?: boolean;
}

export interface LaptopSpec extends FrameSpecBase {
  kind: 'laptop';
  body: { width: number; height: number; radius: number };
  bezel: number;
  /** Metal chin height below the screen. */
  chin: number;
  camera: CameraSpec;
  showMark?: boolean;
}

export interface DesktopSpec extends FrameSpecBase {
  kind: 'desktop';
  display: { width: number; height: number; radius: number };
  bezel: { top: number; left: number; right: number };
  /** Chin height below the screen, included in the display body. */
  chin: number;
  stand: { neckWidth: number; baseWidth: number; baseHeight: number; gap: number };
  camera?: CameraSpec;
  showMark?: boolean;
}

export interface BrowserSpec extends FrameSpecBase {
  kind: 'browser';
  skin: 'chrome' | 'safari' | 'firefox' | 'edge';
  body: { width: number; height: number; radius: number };
  toolbarHeight: number;
}

export type FrameSpec = ShellSpec | LaptopSpec | DesktopSpec | BrowserSpec;
