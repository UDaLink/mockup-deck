import {
  createDeviceLayer,
  createScene,
  type FrameCatalog,
  type FrameDefinition,
  type Scene,
} from '@mockup-deck/core';
import type { AssetMeta } from '@/lib/storage/db';

export function defaultFrameForAsset(
  catalog: FrameCatalog,
  asset: Pick<AssetMeta, 'width' | 'height'>,
): FrameDefinition {
  const ratio = asset.width / Math.max(1, asset.height);
  const preferredId =
    ratio >= 1.2 ? 'browser-chrome' : ratio <= 0.62 ? 'iphone-15-pro' : 'ipad-pro-11';
  const frame = catalog.get(preferredId) ?? catalog.list()[0];
  if (!frame) throw new Error('The frame catalog is empty');
  return frame;
}

export interface SceneForAsset {
  scene: Scene;
  frame: FrameDefinition;
}

/** Builds a starting scene sized for the screenshot's orientation. */
export function sceneForAsset(catalog: FrameCatalog, asset: AssetMeta): SceneForAsset {
  const frame = defaultFrameForAsset(catalog, asset);
  const ratio = asset.width / Math.max(1, asset.height);
  const canvas =
    ratio >= 1.2
      ? { width: 1600, height: 1000 }
      : ratio <= 0.62
        ? { width: 1080, height: 1350 }
        : { width: 1080, height: 1080 };

  const scene = createScene(canvas);
  scene.canvas.background = {
    type: 'linear-gradient',
    from: '#f7f8fc',
    to: '#e2e6f0',
    angle: 135,
  };
  const layer = createDeviceLayer(frame, scene.canvas, {
    assetId: asset.id,
    fitPadding: 0.09,
  });
  return { scene: { ...scene, devices: [layer] }, frame };
}

/** Canvas preset matching a screenshot orientation, if any. */
export function suggestedCanvasSize(
  width: number,
  height: number,
): { width: number; height: number } {
  const ratio = width / Math.max(1, height);
  if (ratio >= 1.6) return { width: 1600, height: 900 };
  if (ratio >= 1.2) return { width: 1600, height: 1000 };
  if (ratio >= 0.85) return { width: 1080, height: 1080 };
  if (ratio >= 0.7) return { width: 1080, height: 1350 };
  return { width: 1080, height: 1920 };
}
