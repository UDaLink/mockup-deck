import type { Scene } from '../scene/types';
import type { SceneRenderer } from '../render/renderer';

export type ExportFormat = 'png' | 'jpeg' | 'webp';

export interface ExportOptions {
  format: ExportFormat;
  scale: number;
  /** 0–1, used by JPEG and WebP. */
  quality?: number;
  /** Matte colour painted behind transparent backgrounds (JPEG has no alpha). */
  matte?: string;
}

export interface ExportResult {
  blob: Blob;
  width: number;
  height: number;
  scale: number;
  fileName: string;
}

const MIME: Record<ExportFormat, string> = {
  png: 'image/png',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
};

export function mimeFor(format: ExportFormat): string {
  return MIME[format];
}

export function extensionFor(format: ExportFormat): string {
  return format === 'jpeg' ? 'jpg' : format;
}

export async function canvasToBlob(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  quality = 0.92,
): Promise<Blob> {
  const mime = MIME[format];
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`The browser could not encode a ${format.toUpperCase()} image`));
      },
      mime,
      format === 'png' ? undefined : quality,
    );
  });
}

export async function exportScene(
  renderer: SceneRenderer,
  scene: Scene,
  options: ExportOptions,
): Promise<ExportResult> {
  const matte = options.matte ?? (options.format === 'jpeg' ? '#ffffff' : undefined);
  const rendered = await renderer.render(scene, { scale: options.scale, matte });
  const blob = await canvasToBlob(rendered.canvas, options.format, options.quality);
  return {
    blob,
    width: rendered.width,
    height: rendered.height,
    scale: rendered.scale,
    fileName: suggestFileName(scene, options.format),
  };
}

export function suggestFileName(scene: Scene, format: ExportFormat): string {
  const stamp = new Date();
  const date = `${stamp.getFullYear()}${String(stamp.getMonth() + 1).padStart(2, '0')}${String(
    stamp.getDate(),
  ).padStart(2, '0')}`;
  const frameName = scene.devices[0]?.frameId?.replace(/[^a-z0-9-]/gi, '') || 'mockup';
  return `mockupdeck-${frameName}-${scene.canvas.width}x${scene.canvas.height}-${date}.${extensionFor(format)}`;
}
