import { describe, expect, it } from 'vitest';
import { parseProjectFile, parseScene, PROJECT_FORMAT } from '../scene/validate';

const validScene = {
  version: 1,
  canvas: {
    width: 800,
    height: 600,
    background: { type: 'solid', color: '#101010' },
  },
  devices: [
    {
      id: 'dev_1',
      frameId: 'browser-chrome',
      colorId: 'light',
      assetId: null,
      x: 400,
      y: 300,
      width: 600,
      rotation: 0,
      opacity: 1,
      screenFit: 'cover',
      shadow: { enabled: true, blur: 30, offsetY: 20, opacity: 0.3 },
      visible: true,
    },
  ],
};

describe('parseScene', () => {
  it('accepts a valid scene', () => {
    const scene = parseScene(validScene);
    expect(scene.canvas.width).toBe(800);
    expect(scene.devices).toHaveLength(1);
    expect(scene.devices[0]!.frameId).toBe('browser-chrome');
  });

  it('rejects non-objects and missing canvas', () => {
    expect(() => parseScene(null)).toThrow(/scene must be an object/);
    expect(() => parseScene({ devices: [] })).toThrow(/missing canvas/);
  });

  it('normalises out-of-range coordinates and defaults', () => {
    const scene = parseScene({
      ...validScene,
      devices: [{ ...validScene.devices[0], x: -50, y: 900, width: 999_999 }],
    });
    expect(scene.devices[0]!.x).toBe(0);
    expect(scene.devices[0]!.y).toBe(600);
    expect(scene.devices[0]!.width).toBe(6400);
  });

  it('rejects unknown background types', () => {
    expect(() =>
      parseScene({
        ...validScene,
        canvas: { ...validScene.canvas, background: { type: 'hologram' } },
      }),
    ).toThrow(/unknown background type/);
  });

  it('falls back to cover for invalid screen fits', () => {
    const scene = parseScene({
      ...validScene,
      devices: [{ ...validScene.devices[0], screenFit: 'squish' }],
    });
    expect(scene.devices[0]!.screenFit).toBe('cover');
  });
});

describe('parseProjectFile', () => {
  it('requires the project format marker', () => {
    expect(() => parseProjectFile({ scene: validScene })).toThrow(/not a MockupDeck project/);
  });

  it('parses the scene and keeps only well-formed embedded assets', () => {
    const project = parseProjectFile({
      format: PROJECT_FORMAT,
      version: 1,
      scene: validScene,
      assets: [
        { id: 'a1', name: 'shot.png', mime: 'image/png', dataUrl: 'data:image/png;base64,AAA' },
        { id: 'a2', name: 'broken.png', mime: 'image/png', dataUrl: 'https://example.com' },
      ],
    });
    expect(project.assets).toHaveLength(1);
    expect(project.assets[0]!.id).toBe('a1');
  });
});
