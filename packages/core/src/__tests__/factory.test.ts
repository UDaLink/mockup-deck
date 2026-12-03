import { describe, expect, it } from 'vitest';
import {
  createDeviceLayer,
  createScene,
  duplicateDevice,
  moveDeviceOrder,
  patchDevice,
  removeDevice,
  resizeCanvas,
  withDevice,
} from '../scene/factory';
import { testFrame } from './fixtures';

describe('createScene', () => {
  it('creates a versioned scene with the default 16:10 canvas', () => {
    const scene = createScene();
    expect(scene.version).toBe(1);
    expect(scene.canvas.width).toBe(1600);
    expect(scene.canvas.height).toBe(1000);
    expect(scene.canvas.background.type).toBe('linear-gradient');
    expect(scene.devices).toEqual([]);
  });

  it('clamps canvas dimensions to the supported range', () => {
    const scene = createScene({ width: 10, height: 99_999 });
    expect(scene.canvas.width).toBe(64);
    expect(scene.canvas.height).toBe(8192);
  });
});

describe('createDeviceLayer', () => {
  it('centres the device and fits it with padding', () => {
    const scene = createScene();
    const layer = createDeviceLayer(testFrame, scene.canvas, { assetId: 'asset_1' });
    expect(layer.x).toBe(800);
    expect(layer.y).toBe(500);
    expect(layer.assetId).toBe('asset_1');
    expect(layer.colorId).toBe('silver');
    expect(layer.width).toBeLessThan(scene.canvas.width);
    expect(layer.shadow.enabled).toBe(true);
    expect(layer.rotation).toBe(0);
  });

  it('uses the aspect ratio to constrain tall devices', () => {
    const scene = createScene({ width: 1000, height: 1000 });
    const tallFrame = { ...testFrame, height: 2000 };
    const layer = createDeviceLayer(tallFrame, scene.canvas);
    expect(layer.width).toBeCloseTo(800 * (1000 / 2000), 0);
  });
});

describe('layer operations', () => {
  it('patches layers immutably', () => {
    const scene = withDevice(createScene(), createDeviceLayer(testFrame, createScene().canvas));
    const device = scene.devices[0]!;
    const next = patchDevice(scene, device.id, { rotation: 12, opacity: 0.5 });
    expect(next.devices[0]!.rotation).toBe(12);
    expect(next.devices[0]!.opacity).toBe(0.5);
    expect(scene.devices[0]!.rotation).toBe(0);
    expect(next).not.toBe(scene);
  });

  it('ignores unknown ids', () => {
    const scene = withDevice(createScene(), createDeviceLayer(testFrame, createScene().canvas));
    const next = patchDevice(scene, 'missing', { rotation: 45 });
    expect(next.devices[0]!.rotation).toBe(0);
  });

  it('removes and duplicates layers', () => {
    const scene = withDevice(createScene(), createDeviceLayer(testFrame, createScene().canvas));
    const id = scene.devices[0]!.id;
    const duplicated = duplicateDevice(scene, id, 30);
    expect(duplicated.devices).toHaveLength(2);
    expect(duplicated.devices[1]!.x).toBe(scene.devices[0]!.x + 30);
    expect(duplicated.devices[1]!.id).not.toBe(id);
    expect(removeDevice(duplicated, id).devices).toHaveLength(1);
  });

  it('reorders layers within bounds', () => {
    let scene = createScene();
    scene = withDevice(scene, createDeviceLayer(testFrame, scene.canvas));
    scene = withDevice(scene, createDeviceLayer(testFrame, scene.canvas));
    const first = scene.devices[0]!.id;
    const moved = moveDeviceOrder(scene, first, 1);
    expect(moved.devices[1]!.id).toBe(first);
    expect(moveDeviceOrder(scene, first, -10).devices[0]!.id).toBe(first);
  });
});

describe('resizeCanvas', () => {
  it('keeps the composition proportional when reflowing', () => {
    let scene = createScene({ width: 1600, height: 1000 });
    scene = withDevice(scene, createDeviceLayer(testFrame, scene.canvas, { width: 800 }));
    const next = resizeCanvas(scene, 800, 500);
    expect(next.canvas.width).toBe(800);
    expect(next.devices[0]!.x).toBe(400);
    expect(next.devices[0]!.y).toBe(250);
    expect(next.devices[0]!.width).toBe(400);
  });

  it('can resize without touching the composition', () => {
    let scene = createScene();
    scene = withDevice(scene, createDeviceLayer(testFrame, scene.canvas, { width: 800 }));
    const next = resizeCanvas(scene, 1080, 1080, false);
    expect(next.devices[0]!.width).toBe(800);
  });
});
