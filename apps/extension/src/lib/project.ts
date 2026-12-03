import { parseProjectFile, PROJECT_FORMAT, type Scene, type ProjectFile } from '@mockup-deck/core';
import { blobToDataUrl } from '@/lib/image';
import { getAsset, saveImageAsset } from '@/lib/storage/assets';

/** Asset ids referenced by a scene (device screens and image backgrounds). */
export function referencedAssetIds(scene: Scene): string[] {
  const ids = new Set<string>();
  for (const device of scene.devices) {
    if (device.assetId) ids.add(device.assetId);
  }
  if (scene.canvas.background.type === 'image') ids.add(scene.canvas.background.assetId);
  return [...ids];
}

export async function buildProjectFile(scene: Scene): Promise<ProjectFile> {
  const assets: NonNullable<ProjectFile['assets']> = [];
  for (const id of referencedAssetIds(scene)) {
    const asset = await getAsset(id);
    if (!asset) continue;
    assets.push({
      id: asset.id,
      name: asset.name,
      mime: asset.mime,
      dataUrl: await blobToDataUrl(asset.blob),
    });
  }
  return { format: PROJECT_FORMAT, version: 1, scene, assets };
}

export function projectFileName(scene: Scene): string {
  const firstDevice = scene.devices[0]?.frameId ?? 'mockup';
  const stamp = new Date().toISOString().slice(0, 10);
  return `mockupdeck-${firstDevice}-${stamp}.mockup.json`;
}

export async function importProjectFile(input: unknown): Promise<Scene> {
  const { scene, assets } = parseProjectFile(input);
  for (const asset of assets) {
    const blob = dataUrlToBlobLoose(asset.dataUrl);
    if (!blob) continue;
    await saveImageAsset(blob, { id: asset.id, name: asset.name, source: 'upload' });
  }
  return scene;
}

function dataUrlToBlobLoose(dataUrl: string): Blob | null {
  try {
    const [header, payload] = dataUrl.split(',');
    if (!header || !payload) return null;
    const mime = /data:([^;]+)/.exec(header)?.[1] ?? 'image/png';
    const binary = atob(payload);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}
