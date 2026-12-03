import { browser } from 'wxt/browser';
import type { FrameDefinition } from '@mockup-deck/core';
import { parseFramePack, frameCatalog, type DeviceFrameCatalog } from '@mockup-deck/device-frames';

const FRAME_PACKS_KEY = 'mockup-deck:frame-packs:v1';

export async function listImportedFrames(): Promise<FrameDefinition[]> {
  const raw = await browser.storage.local.get(FRAME_PACKS_KEY);
  const stored = raw[FRAME_PACKS_KEY];
  if (!Array.isArray(stored)) return [];
  const frames: FrameDefinition[] = [];
  for (const frame of stored) {
    try {
      const parsed = parseFramePack({ format: 'mockup-deck.frames', version: 1, frames: [frame] });
      frames.push(...parsed);
    } catch {
      // Ignore a single corrupted custom frame.
    }
  }
  return frames;
}

export async function importFramePack(input: unknown): Promise<FrameDefinition[]> {
  const frames = parseFramePack(input);
  const existing = await listImportedFrames();
  const merged = new Map(existing.map((frame) => [frame.id, frame]));
  for (const frame of frames) merged.set(frame.id, frame);
  await browser.storage.local.set({ [FRAME_PACKS_KEY]: [...merged.values()] });
  return frames;
}

export function buildFrameCatalog(imported: readonly FrameDefinition[]): DeviceFrameCatalog {
  return imported.length > 0 ? frameCatalog.withExtra(imported) : frameCatalog;
}
