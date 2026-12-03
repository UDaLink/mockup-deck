import { browser } from 'wxt/browser';
import { parseScene, type Scene } from '@mockup-deck/core';

const DRAFTS_KEY = 'mockup-deck:drafts:v1';
const MAX_DRAFTS = 30;

export interface Draft {
  id: string;
  name: string;
  scene: Scene;
  updatedAt: number;
}

interface StoredDrafts {
  drafts: Draft[];
}

async function readAll(): Promise<Draft[]> {
  const raw = await browser.storage.local.get(DRAFTS_KEY);
  const stored = raw[DRAFTS_KEY] as StoredDrafts | undefined;
  if (!stored || !Array.isArray(stored.drafts)) return [];
  const valid: Draft[] = [];
  for (const draft of stored.drafts) {
    try {
      if (typeof draft?.id !== 'string') continue;
      valid.push({
        id: draft.id,
        name: typeof draft.name === 'string' ? draft.name : '',
        scene: parseScene(draft.scene),
        updatedAt: typeof draft.updatedAt === 'number' ? draft.updatedAt : Date.now(),
      });
    } catch {
      // Older or corrupted drafts are ignored rather than blocking the editor.
    }
  }
  return valid.sort((left, right) => right.updatedAt - left.updatedAt);
}

async function writeAll(drafts: Draft[]): Promise<void> {
  const trimmed = [...drafts]
    .sort((left, right) => right.updatedAt - left.updatedAt)
    .slice(0, MAX_DRAFTS);
  await browser.storage.local.set({ [DRAFTS_KEY]: { drafts: trimmed } satisfies StoredDrafts });
}

export async function listDrafts(): Promise<Draft[]> {
  return readAll();
}

export async function getDraft(id: string): Promise<Draft | undefined> {
  return (await readAll()).find((draft) => draft.id === id);
}

export async function saveDraft(draft: Draft): Promise<void> {
  const drafts = await readAll();
  const index = drafts.findIndex((entry) => entry.id === draft.id);
  if (index === -1) drafts.push(draft);
  else drafts[index] = draft;
  await writeAll(drafts);
}

export async function deleteDraft(id: string): Promise<void> {
  const drafts = await readAll();
  await writeAll(drafts.filter((draft) => draft.id !== id));
}

export async function getLastDraftId(): Promise<string | null> {
  const raw = await browser.storage.local.get('mockup-deck:last-draft');
  const id = raw['mockup-deck:last-draft'];
  return typeof id === 'string' ? id : null;
}

export async function setLastDraftId(id: string): Promise<void> {
  await browser.storage.local.set({ 'mockup-deck:last-draft': id });
}
