import { defineBackground } from 'wxt/utils/define-background';
import { browser } from 'wxt/browser';
import { selectCaptureRegion, type CaptureRegion } from '@/lib/capture-region';
import { saveImageAsset } from '@/lib/storage/assets';

interface ClickedTab {
  id?: number;
  windowId?: number;
  url?: string;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, payload] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(header ?? '')?.[1] ?? 'image/png';
  const binary = atob(payload ?? '');
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return new Blob([bytes], { type: mime });
}

async function cropToRegion(blob: Blob, region: CaptureRegion): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(blob);
    const scaleX = bitmap.width / region.viewportWidth;
    const scaleY = bitmap.height / region.viewportHeight;
    const sx = Math.max(0, Math.round(region.x * scaleX));
    const sy = Math.max(0, Math.round(region.y * scaleY));
    const sw = Math.min(bitmap.width - sx, Math.max(1, Math.round(region.width * scaleX)));
    const sh = Math.min(bitmap.height - sy, Math.max(1, Math.round(region.height * scaleY)));
    if (sw <= 0 || sh <= 0) {
      bitmap.close();
      return blob;
    }
    const canvas = new OffscreenCanvas(sw, sh);
    const context = canvas.getContext('2d');
    if (!context) {
      bitmap.close();
      return blob;
    }
    context.drawImage(bitmap, sx, sy, sw, sh, 0, 0, sw, sh);
    bitmap.close();
    return await canvas.convertToBlob({ type: 'image/png' });
  } catch {
    return blob;
  }
}

export default defineBackground(() => {
  const editorUrl = browser.runtime.getURL('/editor.html');

  browser.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
      void browser.tabs.create({ url: editorUrl });
    }
  });

  const openEditor = async (query = '') => {
    await browser.tabs.create({ url: `${editorUrl}${query}`, active: true });
  };

  const captureTab = async (tab: ClickedTab) => {
    if (tab.url?.startsWith(editorUrl)) {
      if (tab.id !== undefined) await browser.tabs.update(tab.id, { active: true });
      return;
    }

    if (tab.id === undefined || tab.windowId === undefined) {
      await openEditor();
      return;
    }

    let region: CaptureRegion | null = null;
    try {
      const results = await browser.scripting.executeScript({
        target: { tabId: tab.id },
        func: selectCaptureRegion,
      });
      region = (results[0]?.result ?? null) as CaptureRegion | null;
    } catch (error) {
      console.warn('[MockupDeck] region selection is unavailable on this page', error);
      await openEditor();
      return;
    }

    if (!region) return;

    try {
      const dataUrl = await browser.tabs.captureVisibleTab(tab.windowId, { format: 'png' });
      const cropped = await cropToRegion(dataUrlToBlob(dataUrl), region);
      const asset = await saveImageAsset(cropped, {
        name: `capture-${new Date().toISOString().replace(/[:.]/g, '-')}.png`,
        source: 'capture',
      });
      await openEditor(`?asset=${encodeURIComponent(asset.id)}`);
    } catch (error) {
      console.warn('[MockupDeck] capture failed, opening the editor instead', error);
      await openEditor();
    }
  };

  browser.action.onClicked.addListener((tab) => {
    void captureTab(tab as ClickedTab);
  });
});
