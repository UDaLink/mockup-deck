import { getDeviceBox, getScreenBox } from '../scene/geometry';
import {
  MAX_EXPORT_PIXELS,
  type DeviceLayer,
  type FrameCatalog,
  type FrameDefinition,
  type Scene,
  type SceneBackground,
} from '../scene/types';
import {
  fitImageRect,
  linearGradientGeometry,
  roundRectPath,
  roundRectPathWithRadii,
} from './canvas';
import { buildFrameSvg, resolveFrameColor } from './frame-svg';

export type AssetImageLoader = (assetId: string) => Promise<CanvasImageSource | null>;

export interface RendererDependencies {
  catalog: FrameCatalog;
  loadImage: AssetImageLoader;
}

export interface RenderOptions {
  /** Output multiplier relative to scene units. */
  scale?: number;
  /** Painted underneath a transparent background (e.g. white for JPEG). */
  matte?: string;
}

export interface RenderedScene {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  scale: number;
}

const EMPTY_SCREEN_FILL = '#0b0d12';

/**
 * Renders scenes onto a canvas. One instance per editor tab: it caches rasterised
 * SVG frames so repeated preview renders stay cheap.
 */
export class SceneRenderer {
  private readonly frameCache = new Map<string, Promise<HTMLImageElement>>();

  constructor(private readonly deps: RendererDependencies) {}

  clearFrameCache(): void {
    this.frameCache.clear();
  }

  renderSize(scene: Scene, scale = 1): { width: number; height: number; scale: number } {
    const safeScale = clampScale(scene, scale);
    return {
      width: Math.round(scene.canvas.width * safeScale),
      height: Math.round(scene.canvas.height * safeScale),
      scale: safeScale,
    };
  }

  async render(scene: Scene, options: RenderOptions = {}): Promise<RenderedScene> {
    const size = this.renderSize(scene, options.scale ?? 1);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable');

    ctx.scale(size.scale, size.scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    await this.paintBackground(ctx, scene, options.matte);

    for (const layer of scene.devices) {
      const frame = this.deps.catalog.get(layer.frameId);
      if (!frame || !layer.visible) continue;
      await this.paintDevice(ctx, layer, frame, size.scale);
    }

    return { canvas, width: size.width, height: size.height, scale: size.scale };
  }

  private async paintBackground(
    ctx: CanvasRenderingContext2D,
    scene: Scene,
    matte?: string,
  ): Promise<void> {
    const { width, height } = scene.canvas;
    const background = scene.canvas.background;

    if (background.type === 'transparent') {
      if (matte) {
        ctx.save();
        ctx.fillStyle = matte;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      return;
    }

    if (background.type === 'solid') {
      ctx.fillStyle = background.color;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    if (background.type === 'linear-gradient') {
      const geometry = linearGradientGeometry(width, height, background.angle);
      const gradient = ctx.createLinearGradient(geometry.x0, geometry.y0, geometry.x1, geometry.y1);
      gradient.addColorStop(0, background.from);
      gradient.addColorStop(1, background.to);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      return;
    }

    await this.paintImageBackground(ctx, background, width, height);
  }

  private async paintImageBackground(
    ctx: CanvasRenderingContext2D,
    background: Extract<SceneBackground, { type: 'image' }>,
    width: number,
    height: number,
  ): Promise<void> {
    const image = await this.deps.loadImage(background.assetId);
    if (!image) {
      ctx.fillStyle = '#e7e9ef';
      ctx.fillRect(0, 0, width, height);
      return;
    }
    const imageWidth = imageSize(image).width;
    const imageHeight = imageSize(image).height;

    const blur = background.blur;
    const inflate = blur * 2;
    const fit = fitImageRect(
      imageWidth,
      imageHeight,
      width + inflate * 2,
      height + inflate * 2,
      background.fit,
      -inflate,
      -inflate,
    );

    ctx.save();
    ctx.globalAlpha = background.opacity;
    if (blur > 0) ctx.filter = `blur(${blur}px)`;
    ctx.drawImage(image, fit.x, fit.y, fit.width, fit.height);
    ctx.restore();
  }

  private async paintDevice(
    ctx: CanvasRenderingContext2D,
    layer: DeviceLayer,
    frame: FrameDefinition,
    scale: number,
  ): Promise<void> {
    const frameImage = await this.getFrameImage(frame, layer.colorId);
    const box = getDeviceBox(layer, frame);
    const screen = getScreenBox(layer, frame);
    const screenshot = layer.assetId ? await this.deps.loadImage(layer.assetId) : null;

    ctx.save();
    ctx.translate(layer.x, layer.y);
    if (layer.rotation !== 0) ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.globalAlpha = layer.opacity;

    // 1. Screen content, clipped to the glass cut-out.
    ctx.save();
    const radius = screen.bottomRadius ?? screen.radius;
    if (screen.bottomRadius !== undefined) {
      roundRectPathWithRadii(ctx, screen.x, screen.y, screen.width, screen.height, [
        screen.radius,
        screen.radius,
        screen.bottomRadius,
        screen.bottomRadius,
      ]);
    } else {
      roundRectPath(ctx, screen.x, screen.y, screen.width, screen.height, radius);
    }
    ctx.clip();
    if (screenshot) {
      const imageWidth = imageSize(screenshot).width;
      const imageHeight = imageSize(screenshot).height;
      const fit = fitImageRect(
        imageWidth,
        imageHeight,
        screen.width,
        screen.height,
        layer.screenFit,
        screen.x,
        screen.y,
      );
      ctx.drawImage(screenshot, fit.x, fit.y, fit.width, fit.height);
    } else {
      ctx.fillStyle = EMPTY_SCREEN_FILL;
      ctx.fillRect(screen.x, screen.y, screen.width, screen.height);
    }
    ctx.restore();

    // 2. The frame itself, with an optional alpha-following drop shadow.
    if (layer.shadow.enabled) {
      ctx.save();
      ctx.shadowColor = `rgba(0, 0, 0, ${layer.shadow.opacity})`;
      // Canvas shadow blur/offset are in device pixels and ignore the CTM,
      // so scale them explicitly to keep exports visually identical to preview.
      ctx.shadowBlur = layer.shadow.blur * scale;
      ctx.shadowOffsetY = layer.shadow.offsetY * scale;
      ctx.drawImage(frameImage, -box.width / 2, -box.height / 2, box.width, box.height);
      ctx.restore();
    } else {
      ctx.drawImage(frameImage, -box.width / 2, -box.height / 2, box.width, box.height);
    }

    ctx.restore();
  }

  private getFrameImage(frame: FrameDefinition, colorId: string): Promise<HTMLImageElement> {
    const key = `${frame.id}:${resolveFrameColor(frame, colorId).id}`;
    const cached = this.frameCache.get(key);
    if (cached) return cached;

    const svg = buildFrameSvg(frame, colorId);
    const promise = loadSvgImage(svg).catch((error: unknown) => {
      this.frameCache.delete(key);
      throw error;
    });
    this.frameCache.set(key, promise);
    return promise;
  }
}

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to rasterise SVG frame'));
    };
    image.src = url;
  });
}

function clampScale(scene: Scene, scale: number): number {
  const requested = Number.isFinite(scale) ? Math.max(0.1, scale) : 1;
  const pixels = scene.canvas.width * scene.canvas.height * requested * requested;
  if (pixels <= MAX_EXPORT_PIXELS) return requested;
  return Math.sqrt(MAX_EXPORT_PIXELS / (scene.canvas.width * scene.canvas.height));
}

/** Reads the intrinsic size from images, bitmaps and other canvas sources. */
function imageSize(source: CanvasImageSource): { width: number; height: number } {
  const sized = source as unknown as {
    width?: number;
    height?: number;
    naturalWidth?: number;
    naturalHeight?: number;
  };
  return {
    width: sized.naturalWidth || sized.width || 0,
    height: sized.naturalHeight || sized.height || 0,
  };
}
