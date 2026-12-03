import { describe, expect, it } from 'vitest';
import {
  fitWidthToCanvas,
  getDeviceBox,
  getRotatedCorners,
  getScreenBox,
  hitTestDevice,
} from '../scene/geometry';
import { createDeviceLayer } from '../scene/factory';
import { testFrame } from './fixtures';

const layer = {
  ...createDeviceLayer(
    testFrame,
    { width: 1600, height: 1000, background: { type: 'transparent' } },
    {
      width: 500,
    },
  ),
  x: 500,
  y: 500,
};

describe('getScreenBox', () => {
  it('maps the frame screen rect into layer-local canvas units', () => {
    const box = getScreenBox(layer, testFrame);
    expect(box.width).toBe(400);
    expect(box.height).toBe(300);
    expect(box.x).toBe(-200);
    expect(box.y).toBe(-150);
    expect(box.radius).toBe(10);
  });

  it('scales the bottom radius when present', () => {
    const frame = {
      ...testFrame,
      screen: { ...testFrame.screen, bottomRadius: 40 },
    };
    const box = getScreenBox(layer, frame);
    expect(box.bottomRadius).toBe(20);
  });
});

describe('getDeviceBox', () => {
  it('derives height from the frame aspect ratio', () => {
    const box = getDeviceBox(layer, testFrame);
    expect(box.width).toBe(500);
    expect(box.height).toBe(350);
    expect(box.left).toBe(250);
    expect(box.top).toBe(325);
  });
});

describe('hitTestDevice', () => {
  it('hits the unrotated rectangle and misses outside', () => {
    expect(hitTestDevice(layer, testFrame, 500, 500)).toBe(true);
    expect(hitTestDevice(layer, testFrame, 749, 674)).toBe(true);
    expect(hitTestDevice(layer, testFrame, 760, 500)).toBe(false);
  });

  it('respects rotation', () => {
    const rotated = { ...layer, rotation: 90 };
    expect(hitTestDevice(rotated, testFrame, 500, 700)).toBe(true);
    expect(hitTestDevice(rotated, testFrame, 700, 500)).toBe(false);
  });
});

describe('getRotatedCorners', () => {
  it('rotates corners around the centre', () => {
    const corners = getRotatedCorners({ ...layer, rotation: 90 }, testFrame);
    expect(corners[0]![0]).toBeCloseTo(675);
    expect(corners[0]![1]).toBeCloseTo(250);
  });
});

describe('fitWidthToCanvas', () => {
  it('respects both canvas dimensions and padding', () => {
    const width = fitWidthToCanvas(1600, 1000, testFrame, 0.1);
    expect(width).toBeCloseTo(1142.85, 1);
  });
});
