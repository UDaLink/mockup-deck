import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  SceneRenderer,
  getDeviceBox,
  type DeviceLayer,
  type FrameCatalog,
} from '@mockup-deck/core';
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react';
import { cn } from '@/lib/cn';
import { t } from '@/lib/i18n';
import { loadAssetImage } from '@/lib/storage/assets';
import { clampDeviceWidth, useEditorStore } from '@/store/editor';
import { Button } from '@/components/ui/Button';

interface CanvasStageProps {
  catalog: FrameCatalog;
  onAddDevice: () => void;
}

type DragMode = 'move' | 'scale' | 'rotate';

interface DragState {
  pointerId: number;
  mode: DragMode;
  deviceId: string;
  pushed: boolean;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
  startWidth: number;
  startRotation: number;
  centerClientX: number;
  centerClientY: number;
  startDistance: number;
  startAngle: number;
}

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 4;

function normalizeAngle(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}

export function CanvasStage({ catalog, onAddDevice }: CanvasStageProps) {
  const scene = useEditorStore((state) => state.scene);
  const selectedId = useEditorStore((state) => state.selectedId);
  const select = useEditorStore((state) => state.select);
  const updateDevice = useEditorStore((state) => state.updateDevice);
  const pushHistory = useEditorStore((state) => state.pushHistory);

  const [zoom, setZoom] = useState(1);
  const [autoFit, setAutoFit] = useState(true);
  const [viewport, setViewport] = useState({ width: 900, height: 640 });

  const viewportRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<DragState | null>(null);

  const renderer = useMemo(
    () => new SceneRenderer({ catalog, loadImage: loadAssetImage }),
    [catalog],
  );

  const sceneRef = useRef(scene);
  sceneRef.current = scene;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  useEffect(() => {
    const element = viewportRef.current;
    if (!element) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fitZoom = useMemo(() => {
    if (!scene) return 1;
    const padding = 112;
    const available = Math.max(160, viewport.width - padding);
    const availableHeight = Math.max(160, viewport.height - padding);
    const fit = Math.min(available / scene.canvas.width, availableHeight / scene.canvas.height);
    return Math.min(Math.max(fit, MIN_ZOOM), 2);
  }, [scene, viewport]);

  useEffect(() => {
    if (!autoFit) return;
    setZoom(Math.round(fitZoom * 1000) / 1000);
  }, [autoFit, fitZoom]);

  const renderInFlight = useRef(false);
  const renderPending = useRef(false);

  const draw = useCallback(async () => {
    if (renderInFlight.current) {
      renderPending.current = true;
      return;
    }
    const current = sceneRef.current;
    if (!current) return;
    renderInFlight.current = true;
    try {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const scale = Math.min(Math.max(zoomRef.current * dpr, 0.5), 4);
      const rendered = await renderer.render(current, { scale });
      const canvas = canvasRef.current;
      if (!canvas) return;
      if (sceneRef.current !== current) {
        renderPending.current = true;
        return;
      }
      canvas.width = rendered.width;
      canvas.height = rendered.height;
      const context = canvas.getContext('2d');
      if (context) {
        context.clearRect(0, 0, rendered.width, rendered.height);
        context.drawImage(rendered.canvas, 0, 0);
      }
    } catch (error) {
      console.error('[MockupDeck] render failed', error);
    } finally {
      renderInFlight.current = false;
      if (renderPending.current) {
        renderPending.current = false;
        void draw();
      }
    }
  }, [renderer]);

  useEffect(() => {
    void draw();
  }, [scene, zoom, draw]);

  const zoomBy = (factor: number) => {
    setAutoFit(false);
    setZoom((value) =>
      Math.min(Math.max(Math.round(value * factor * 100) / 100, MIN_ZOOM), MAX_ZOOM),
    );
  };

  const startDrag = (event: ReactPointerEvent<HTMLDivElement>, device: DeviceLayer) => {
    if (event.button !== 0) return;
    const handle = (event.target as HTMLElement)
      .closest('[data-handle]')
      ?.getAttribute('data-handle');
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const currentZoom = zoomRef.current;
    const centerClientX = rect.left + device.x * currentZoom;
    const centerClientY = rect.top + device.y * currentZoom;

    select(device.id);
    dragRef.current = {
      pointerId: event.pointerId,
      mode: handle === 'scale' ? 'scale' : handle === 'rotate' ? 'rotate' : 'move',
      deviceId: device.id,
      pushed: false,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: device.x,
      startY: device.y,
      startWidth: device.width,
      startRotation: device.rotation,
      centerClientX,
      centerClientY,
      startDistance: Math.max(
        1,
        Math.hypot(event.clientX - centerClientX, event.clientY - centerClientY),
      ),
      startAngle: Math.atan2(event.clientY - centerClientY, event.clientX - centerClientX),
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.stopPropagation();
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const device = sceneRef.current?.devices.find((entry) => entry.id === drag.deviceId);
    if (!device) return;
    if (!drag.pushed) {
      pushHistory();
      drag.pushed = true;
    }
    const currentZoom = zoomRef.current;

    if (drag.mode === 'move') {
      const x = Math.round(drag.startX + (event.clientX - drag.startClientX) / currentZoom);
      const y = Math.round(drag.startY + (event.clientY - drag.startClientY) / currentZoom);
      updateDevice(device.id, { x, y }, false);
      return;
    }

    if (drag.mode === 'scale') {
      const distance = Math.hypot(
        event.clientX - drag.centerClientX,
        event.clientY - drag.centerClientY,
      );
      const width = clampDeviceWidth((drag.startWidth * distance) / drag.startDistance);
      updateDevice(device.id, { width }, false);
      return;
    }

    const angle = Math.atan2(
      event.clientY - drag.centerClientY,
      event.clientX - drag.centerClientX,
    );
    const degrees = normalizeAngle(
      drag.startRotation + ((angle - drag.startAngle) * 180) / Math.PI,
    );
    updateDevice(device.id, { rotation: Math.round(degrees * 10) / 10 }, false);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragRef.current || dragRef.current.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
  };

  if (!scene) return null;

  return (
    <div
      ref={viewportRef}
      className="relative flex min-h-0 min-w-0 flex-1 overflow-auto bg-[radial-gradient(circle_at_50%_35%,#171c26_0%,#0b0d12_72%)]"
    >
      <div className="flex min-h-full min-w-full p-14">
        <div
          ref={stageRef}
          className="relative m-auto shrink-0 rounded-[2px] shadow-[0_24px_80px_rgba(0,0,0,0.55)] ring-1 ring-white/[0.04]"
          style={{
            width: scene.canvas.width * zoom,
            height: scene.canvas.height * zoom,
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) select(null);
          }}
        >
          <canvas
            ref={canvasRef}
            onClick={() => select(null)}
            className="block h-full w-full rounded-[2px]"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #1a1e27 25%, transparent 25%), linear-gradient(-45deg, #1a1e27 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1a1e27 75%), linear-gradient(-45deg, transparent 75%, #1a1e27 75%)',
              backgroundSize: '16px 16px',
              backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0',
            }}
          />

          {scene.devices.map((device) => {
            const frame = catalog.get(device.frameId);
            if (!frame) return null;
            const box = getDeviceBox(device, frame);
            const isSelected = device.id === selectedId;
            return (
              <div
                key={device.id}
                className={cn(
                  'absolute touch-none',
                  isSelected ? 'z-20 cursor-move' : 'z-10 cursor-pointer',
                )}
                style={{
                  left: box.left * zoom,
                  top: box.top * zoom,
                  width: box.width * zoom,
                  height: box.height * zoom,
                  transform: `rotate(${device.rotation}deg)`,
                }}
                onPointerDown={(event) => startDrag(event, device)}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                {isSelected && (
                  <>
                    <div className="pointer-events-none absolute inset-0 rounded-[3px] ring-1 ring-accent/90" />
                    <div
                      data-handle="scale"
                      className="absolute -bottom-1.5 -right-1.5 size-3 cursor-nwse-resize rounded-[3px] border border-white/60 bg-accent shadow"
                    />
                    <div
                      data-handle="rotate"
                      className="absolute -top-8 left-1/2 flex -translate-x-1/2 cursor-grab flex-col items-center gap-1"
                    >
                      <span className="size-3.5 rounded-full border border-white/50 bg-accent shadow" />
                      <span className="h-4 w-px bg-accent/70" />
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {scene.devices.length === 0 && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
          <div className="pointer-events-auto flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-ink-900/85 px-7 py-6 text-center backdrop-blur">
            <p className="max-w-56 text-xs leading-relaxed text-fg-muted">
              {t('device.noSelection')}
            </p>
            <Button variant="primary" size="sm" onClick={onAddDevice}>
              {t('toolbar.addDevice')}
            </Button>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-4 left-4 rounded-md border border-white/[0.06] bg-ink-950/70 px-2 py-1 font-mono text-[10px] text-fg-dim">
        {scene.canvas.width} × {scene.canvas.height}
      </div>

      <div className="absolute bottom-4 right-4 flex items-center gap-0.5 rounded-xl border border-line-strong bg-ink-850/90 p-1 shadow-lg backdrop-blur">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => zoomBy(1 / 1.15)}
          title={t('toolbar.zoomOut')}
        >
          <ZoomOut size={14} />
        </Button>
        <button
          type="button"
          onClick={() => {
            setAutoFit(false);
            setZoom(1);
          }}
          className="w-12 text-center font-mono text-[11px] text-fg-muted transition hover:text-fg"
          title={t('zoom.label')}
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => zoomBy(1.15)}
          title={t('toolbar.zoomIn')}
        >
          <ZoomIn size={14} />
        </Button>
        <div className="mx-0.5 h-5 w-px bg-line" />
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setAutoFit(true)}
          title={t('toolbar.fit')}
        >
          <Maximize2 size={14} />
        </Button>
      </div>
    </div>
  );
}
