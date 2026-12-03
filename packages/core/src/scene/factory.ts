import { fitWidthToCanvas } from './geometry';
import { defaultCanvas } from './presets';
import {
  DEFAULT_DEVICE_SHADOW,
  MAX_CANVAS_SIZE,
  MIN_CANVAS_SIZE,
  SCENE_VERSION,
  type DeviceLayer,
  type FrameDefinition,
  type Scene,
  type ScreenFit,
} from './types';

export function createId(prefix: string): string {
  const uuid =
    typeof globalThis.crypto !== 'undefined' && 'randomUUID' in globalThis.crypto
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${uuid}`;
}

export interface CreateSceneOptions {
  width?: number;
  height?: number;
  background?: Scene['canvas']['background'];
}

export function createScene(options: CreateSceneOptions = {}): Scene {
  const base = defaultCanvas();
  return {
    version: SCENE_VERSION,
    canvas: {
      width: clampSize(options.width ?? base.width),
      height: clampSize(options.height ?? base.height),
      background: options.background ?? base.background,
    },
    devices: [],
  };
}

export interface CreateDeviceOptions {
  assetId?: string | null;
  colorId?: string;
  width?: number;
  fitPadding?: number;
  screenFit?: ScreenFit;
}

export function createDeviceLayer(
  frame: FrameDefinition,
  canvas: Scene['canvas'],
  options: CreateDeviceOptions = {},
): DeviceLayer {
  const width =
    options.width ??
    fitWidthToCanvas(canvas.width, canvas.height, frame, options.fitPadding ?? 0.1);
  return {
    id: createId('dev'),
    frameId: frame.id,
    colorId: options.colorId ?? frame.colors[0]?.id ?? 'default',
    assetId: options.assetId ?? null,
    x: canvas.width / 2,
    y: canvas.height / 2,
    width,
    rotation: 0,
    opacity: 1,
    screenFit: options.screenFit ?? 'cover',
    shadow: { ...DEFAULT_DEVICE_SHADOW },
    visible: true,
  };
}

export function withDevice(scene: Scene, layer: DeviceLayer): Scene {
  return { ...scene, devices: [...scene.devices, layer] };
}

/** Immutably patches a device layer. Unknown ids are ignored. */
export function patchDevice(
  scene: Scene,
  deviceId: string,
  patch: Partial<Omit<DeviceLayer, 'id'>>,
): Scene {
  return {
    ...scene,
    devices: scene.devices.map((device) =>
      device.id === deviceId ? { ...device, ...patch } : device,
    ),
  };
}

export function removeDevice(scene: Scene, deviceId: string): Scene {
  return { ...scene, devices: scene.devices.filter((device) => device.id !== deviceId) };
}

export function moveDeviceOrder(scene: Scene, deviceId: string, delta: number): Scene {
  const index = scene.devices.findIndex((device) => device.id === deviceId);
  if (index === -1) return scene;
  const target = Math.min(Math.max(index + delta, 0), scene.devices.length - 1);
  if (target === index) return scene;
  const devices = [...scene.devices];
  const [moved] = devices.splice(index, 1);
  if (!moved) return scene;
  devices.splice(target, 0, moved);
  return { ...scene, devices };
}

export function duplicateDevice(scene: Scene, deviceId: string, offset = 28): Scene {
  const source = scene.devices.find((device) => device.id === deviceId);
  if (!source) return scene;
  const copy: DeviceLayer = {
    ...source,
    id: createId('dev'),
    x: source.x + offset,
    y: source.y + offset,
    shadow: { ...source.shadow },
  };
  return withDevice(scene, copy);
}

/** Resize the canvas, optionally keeping composition proportional. */
export function resizeCanvas(scene: Scene, width: number, height: number, reflow = true): Scene {
  const nextWidth = clampSize(width);
  const nextHeight = clampSize(height);
  if (!reflow) {
    return { ...scene, canvas: { ...scene.canvas, width: nextWidth, height: nextHeight } };
  }
  const ratioX = nextWidth / scene.canvas.width;
  const ratioY = nextHeight / scene.canvas.height;
  const ratio = Math.min(ratioX, ratioY);
  const devices = scene.devices.map((device) => ({
    ...device,
    x: device.x * ratioX,
    y: device.y * ratioY,
    width: device.width * ratio,
  }));
  return { ...scene, canvas: { ...scene.canvas, width: nextWidth, height: nextHeight }, devices };
}

export function cloneScene(scene: Scene): Scene {
  return structuredClone(scene);
}

export function clampSize(value: number): number {
  return Math.round(Math.min(Math.max(value, MIN_CANVAS_SIZE), MAX_CANVAS_SIZE));
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
