import {
  MAX_CANVAS_SIZE,
  MAX_DEVICE_WIDTH,
  MIN_CANVAS_SIZE,
  MIN_DEVICE_WIDTH,
  SCENE_VERSION,
  type DeviceLayer,
  type DeviceShadow,
  type Scene,
  type SceneBackground,
  type ScreenFit,
} from './types';

export class SceneValidationError extends Error {
  constructor(
    message: string,
    readonly path = 'scene',
  ) {
    super(`${path}: ${message}`);
    this.name = 'SceneValidationError';
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);

const isColor = (value: unknown): value is string =>
  typeof value === 'string' && /^(#|rgb|hsl|oklch|color-mix|var\(--)/i.test(value.trim());

const isScreenFit = (value: unknown): value is ScreenFit =>
  value === 'cover' || value === 'contain' || value === 'stretch';

function numberIn(
  value: unknown,
  min: number,
  max: number,
  path: string,
  fallback?: number,
): number {
  if (!isFiniteNumber(value)) {
    if (fallback !== undefined) return fallback;
    throw new SceneValidationError(`expected a number, received ${String(value)}`, path);
  }
  return Math.min(Math.max(value, min), max);
}

function parseShadow(value: unknown, path: string): DeviceShadow {
  if (!isRecord(value)) {
    throw new SceneValidationError('shadow must be an object', path);
  }
  return {
    enabled: Boolean(value.enabled),
    blur: numberIn(value.blur, 0, 400, `${path}.blur`, 56),
    offsetY: numberIn(value.offsetY, -400, 400, `${path}.offsetY`, 26),
    opacity: numberIn(value.opacity, 0, 1, `${path}.opacity`, 0.32),
  };
}

function parseBackground(value: unknown, path: string): SceneBackground {
  if (!isRecord(value)) throw new SceneValidationError('background must be an object', path);
  const type = value.type;
  switch (type) {
    case 'solid':
      if (!isColor(value.color)) throw new SceneValidationError('invalid colour', `${path}.color`);
      return { type, color: value.color };
    case 'linear-gradient':
      if (!isColor(value.from) || !isColor(value.to)) {
        throw new SceneValidationError('invalid gradient stop', `${path}.from/to`);
      }
      return {
        type,
        from: value.from,
        to: value.to,
        angle: numberIn(value.angle, -720, 720, `${path}.angle`, 135),
      };
    case 'image':
      if (typeof value.assetId !== 'string' || !value.assetId) {
        throw new SceneValidationError('missing assetId', `${path}.assetId`);
      }
      return {
        type,
        assetId: value.assetId,
        fit: value.fit === 'contain' ? 'contain' : 'cover',
        blur: numberIn(value.blur, 0, 80, `${path}.blur`, 0),
        opacity: numberIn(value.opacity, 0, 1, `${path}.opacity`, 1),
      };
    case 'transparent':
      return { type };
    default:
      throw new SceneValidationError(`unknown background type "${String(type)}"`, `${path}.type`);
  }
}

function parseDevice(
  value: unknown,
  path: string,
  canvas: { width: number; height: number },
): DeviceLayer {
  if (!isRecord(value)) throw new SceneValidationError('device must be an object', path);
  if (typeof value.id !== 'string' || !value.id)
    throw new SceneValidationError('missing id', `${path}.id`);
  if (typeof value.frameId !== 'string' || !value.frameId)
    throw new SceneValidationError('missing frameId', `${path}.frameId`);

  return {
    id: value.id,
    name: typeof value.name === 'string' ? value.name : undefined,
    frameId: value.frameId,
    colorId: typeof value.colorId === 'string' ? value.colorId : 'default',
    assetId: typeof value.assetId === 'string' && value.assetId ? value.assetId : null,
    x: numberIn(value.x, 0, canvas.width, `${path}.x`, canvas.width / 2),
    y: numberIn(value.y, 0, canvas.height, `${path}.y`, canvas.height / 2),
    width: numberIn(value.width, MIN_DEVICE_WIDTH, MAX_DEVICE_WIDTH, `${path}.width`, 400),
    rotation: numberIn(value.rotation, -360, 360, `${path}.rotation`, 0),
    opacity: numberIn(value.opacity, 0, 1, `${path}.opacity`, 1),
    screenFit: isScreenFit(value.screenFit) ? value.screenFit : 'cover',
    shadow: parseShadow(value.shadow, `${path}.shadow`),
    visible: value.visible !== false,
  };
}

/**
 * Validates and normalises untrusted scene data (project files, drafts written by older versions).
 * Throws a `SceneValidationError` with a JSON path when the data cannot be coerced.
 */
export function parseScene(input: unknown): Scene {
  if (!isRecord(input)) throw new SceneValidationError('scene must be an object');
  const canvasInput = input.canvas;
  if (!isRecord(canvasInput)) throw new SceneValidationError('missing canvas', 'canvas');

  const width = numberIn(canvasInput.width, MIN_CANVAS_SIZE, MAX_CANVAS_SIZE, 'canvas.width', 1600);
  const height = numberIn(
    canvasInput.height,
    MIN_CANVAS_SIZE,
    MAX_CANVAS_SIZE,
    'canvas.height',
    1000,
  );

  const devicesInput = input.devices;
  if (!Array.isArray(devicesInput)) throw new SceneValidationError('devices must be an array');

  return {
    version: SCENE_VERSION,
    canvas: {
      width,
      height,
      background: parseBackground(canvasInput.background, 'canvas.background'),
    },
    devices: devicesInput.map((device, index) =>
      parseDevice(device, `devices[${index}]`, { width, height }),
    ),
  };
}

export const PROJECT_FORMAT = 'mockup-deck' as const;

export interface ProjectFile {
  format: typeof PROJECT_FORMAT;
  version: 1;
  scene: Scene;
  assets?: EmbeddedAsset[];
}

export interface EmbeddedAsset {
  id: string;
  name: string;
  mime: string;
  dataUrl: string;
}

export function parseProjectFile(input: unknown): { scene: Scene; assets: EmbeddedAsset[] } {
  if (!isRecord(input) || input.format !== PROJECT_FORMAT) {
    throw new SceneValidationError('not a MockupDeck project file', 'format');
  }
  const scene = parseScene(input.scene);
  const assets = Array.isArray(input.assets)
    ? input.assets.filter((asset): asset is EmbeddedAsset => {
        if (!isRecord(asset)) return false;
        return (
          typeof asset.id === 'string' &&
          typeof asset.name === 'string' &&
          typeof asset.mime === 'string' &&
          typeof asset.dataUrl === 'string' &&
          asset.dataUrl.startsWith('data:')
        );
      })
    : [];
  return { scene, assets };
}
