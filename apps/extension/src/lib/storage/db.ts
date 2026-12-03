import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export type AssetSource = 'capture' | 'upload' | 'background';

export interface AssetMeta {
  id: string;
  name: string;
  mime: string;
  width: number;
  height: number;
  createdAt: number;
  source: AssetSource;
}

export interface StoredAsset extends AssetMeta {
  blob: Blob;
}

interface MockupDeckDB extends DBSchema {
  assets: {
    key: string;
    value: StoredAsset;
  };
}

let database: Promise<IDBPDatabase<MockupDeckDB>> | null = null;

export function getDatabase(): Promise<IDBPDatabase<MockupDeckDB>> {
  database ??= openDB<MockupDeckDB>('mockup-deck', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('assets')) {
        db.createObjectStore('assets', { keyPath: 'id' });
      }
    },
  });
  return database;
}

export function metaOf(asset: StoredAsset): AssetMeta {
  const { blob: _blob, ...meta } = asset;
  return meta;
}
