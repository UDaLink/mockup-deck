import { MIN_DEVICE_WIDTH, type DeviceLayer, type FrameDefinition, type ScreenRect } from './types';

export interface DeviceBox {
  /** Full artwork size in canvas units. */
  width: number;
  height: number;
  /** Centre in canvas units. */
  centerX: number;
  centerY: number;
  /** Axis-aligned box before rotation. */
  left: number;
  top: number;
}

export interface ScreenBox {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  bottomRadius?: number;
}

/** Converts the frame's screen rectangle into canvas units for a placed device. */
export function getScreenBox(layer: DeviceLayer, frame: FrameDefinition): ScreenBox {
  const k = layer.width / frame.width;
  const height = (layer.width / frame.width) * frame.height;
  const screen: ScreenRect = frame.screen;
  return {
    x: -layer.width / 2 + screen.x * k,
    y: -height / 2 + screen.y * k,
    width: screen.width * k,
    height: screen.height * k,
    radius: screen.radius * k,
    bottomRadius: screen.bottomRadius !== undefined ? screen.bottomRadius * k : undefined,
  };
}

/** Full device box in canvas space (unrotated). */
export function getDeviceBox(layer: DeviceLayer, frame: FrameDefinition): DeviceBox {
  const width = layer.width;
  const height = (layer.width / frame.width) * frame.height;
  return {
    width,
    height,
    centerX: layer.x,
    centerY: layer.y,
    left: layer.x - width / 2,
    top: layer.y - height / 2,
  };
}

/** Corners of the rotated device box, used for hit-testing and selection overlays. */
export function getRotatedCorners(
  layer: DeviceLayer,
  frame: FrameDefinition,
): Array<[number, number]> {
  const box = getDeviceBox(layer, frame);
  const hw = box.width / 2;
  const hh = box.height / 2;
  const rad = (layer.rotation * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const corners: Array<[number, number]> = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ];
  return corners.map(([x, y]) => [layer.x + x * cos - y * sin, layer.y + x * sin + y * cos]);
}

/** Largest device width that fits inside the canvas with the given padding ratio. */
export function fitWidthToCanvas(
  canvasWidth: number,
  canvasHeight: number,
  frame: FrameDefinition,
  padding = 0.08,
): number {
  const maxW = canvasWidth * (1 - padding * 2);
  const maxH = canvasHeight * (1 - padding * 2);
  const byHeight = (maxH / frame.height) * frame.width;
  return Math.max(MIN_DEVICE_WIDTH, Math.min(maxW, byHeight));
}

/** Whether a point (canvas space) falls inside the rotated device rectangle. */
export function hitTestDevice(
  layer: DeviceLayer,
  frame: FrameDefinition,
  px: number,
  py: number,
): boolean {
  const rad = (-layer.rotation * Math.PI) / 180;
  const dx = px - layer.x;
  const dy = py - layer.y;
  const localX = dx * Math.cos(rad) - dy * Math.sin(rad);
  const localY = dx * Math.sin(rad) + dy * Math.cos(rad);
  const box = getDeviceBox(layer, frame);
  return Math.abs(localX) <= box.width / 2 && Math.abs(localY) <= box.height / 2;
}
