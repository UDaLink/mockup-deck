import { createId } from '@mockup-deck/core';
import { readImageSize } from '@/lib/image';
import { getDatabase, metaOf, type AssetMeta, type AssetSource, type StoredAsset } from './db';

export interface SaveAssetOptions {
  id?: string;
  name?: string;
  source?: AssetSource;
}

export async function saveImageAsset(
  blob: Blob,
  options: SaveAssetOptions = {},
): Promise<AssetMeta> {
  const size = await readImageSize(blob);
  const asset: StoredAsset = {
    id: options.id ?? createId('asset'),
    name: options.name ?? 'screenshot.png',
    mime: blob.type || 'image/png',
    width: size.width,
    height: size.height,
    createdAt: Date.now(),
    source: options.source ?? 'upload',
    blob,
  };
  const db = await getDatabase();
  await db.put('assets', asset);
  return metaOf(asset);
}

export async function listAssets(): Promise<AssetMeta[]> {
  const db = await getDatabase();
  const assets = await db.getAll('assets');
  return assets.map(metaOf).sort((left, right) => right.createdAt - left.createdAt);
}

export async function getAsset(id: string): Promise<StoredAsset | undefined> {
  const db = await getDatabase();
  return db.get('assets', id);
}

export async function getAssetBlob(id: string): Promise<Blob | undefined> {
  return (await getAsset(id))?.blob;
}

export async function deleteAsset(id: string): Promise<void> {
  const db = await getDatabase();
  await db.delete('assets', id);
  invalidateAssetImage(id);
}

const imageCache = new Map<string, Promise<ImageBitmap | null>>();

/** Decoded bitmaps shared by the renderer and previews. */
export function loadAssetImage(id: string): Promise<ImageBitmap | null> {
  const cached = imageCache.get(id);
  if (cached) return cached;
  const promise = (async () => {
    const asset = await getAsset(id);
    if (!asset) return null;
    try {
      return await createImageBitmap(asset.blob);
    } catch {
      return null;
    }
  })();
  imageCache.set(id, promise);
  return promise;
}

export function invalidateAssetImage(id: string): void {
  const cached = imageCache.get(id);
  imageCache.delete(id);
  void cached?.then((bitmap) => bitmap?.close()).catch(() => undefined);
}
