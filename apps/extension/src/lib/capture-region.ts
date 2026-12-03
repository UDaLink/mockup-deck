/**
 * Injected into the active tab (via chrome.scripting.executeScript) when the
 * user clicks the toolbar icon. Lets them drag a rectangle over the visible
 * viewport and resolves with that rectangle in CSS pixels.
 *
 * This function is serialized by Chrome, so it must be fully self-contained:
 * no imports, no module-level constants, no helper functions.
 */
export interface CaptureRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
}

export async function selectCaptureRegion(): Promise<CaptureRegion | null> {
  const hostId = '__mockupdeck_region_selector__';
  document.getElementById(hostId)?.remove();

  return await new Promise<CaptureRegion | null>((resolve) => {
    const host = document.createElement('div');
    host.id = hostId;
    host.style.cssText =
      'position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:transparent;';
    const shadow = host.attachShadow({ mode: 'open' });
    const chinese = navigator.language.toLowerCase().startsWith('zh');
    shadow.innerHTML = `
      <style>
        :host { all: initial; }
        .hint {
          position: fixed; top: 18px; left: 50%; transform: translateX(-50%);
          display: flex; align-items: center; gap: 8px;
          padding: 8px 14px; border-radius: 999px;
          background: rgba(14,17,23,0.92); color: #e8ecf5;
          font: 500 12px/1.4 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
          box-shadow: 0 8px 30px rgba(0,0,0,0.45); border: 1px solid rgba(255,255,255,0.12);
          pointer-events: none; white-space: nowrap;
        }
        .hint b { color: #8ea2ff; font-weight: 600; }
        .selection {
          position: fixed; display: none; box-sizing: border-box;
          border: 2px solid #5b7cfa; background: rgba(91,124,250,0.06);
          box-shadow: 0 0 0 100vmax rgba(8,10,14,0.45);
          pointer-events: none;
        }
        .size {
          position: absolute; right: -2px; bottom: -30px;
          padding: 4px 8px; border-radius: 6px;
          background: rgba(14,17,23,0.92); color: #aeb7c7;
          font: 500 11px/1.2 ui-monospace, SFMono-Regular, Menlo, monospace;
          border: 1px solid rgba(255,255,255,0.12); white-space: nowrap;
        }
        .toolbar {
          position: fixed; display: none; align-items: center; gap: 8px;
          padding: 6px; border-radius: 12px;
          background: rgba(14,17,23,0.96); border: 1px solid rgba(255,255,255,0.14);
          box-shadow: 0 14px 40px rgba(0,0,0,0.5);
          font: 500 12px/1 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
        }
        .toolbar button {
          all: unset; cursor: pointer; padding: 8px 14px; border-radius: 8px;
          color: #aeb7c7; transition: background 120ms ease, color 120ms ease;
        }
        .toolbar button:hover { background: rgba(255,255,255,0.07); color: #e8ecf5; }
        .toolbar button.primary { background: #5b7cfa; color: #fff; }
        .toolbar button.primary:hover { background: #6d8bff; }
      </style>
      <div class="hint">${chinese ? '拖拽框选截图区域 · <b>Esc</b> 取消' : 'Drag to select an area · <b>Esc</b> to cancel'}</div>
      <div class="selection"><span class="size"></span></div>
      <div class="toolbar">
        <button type="button" data-action="cancel">${chinese ? '取消' : 'Cancel'}</button>
        <button type="button" class="primary" data-action="capture">${chinese ? '截取' : 'Capture'}</button>
      </div>
    `;

    const hint = shadow.querySelector<HTMLElement>('.hint');
    const selection = shadow.querySelector<HTMLElement>('.selection');
    const sizeLabel = shadow.querySelector<HTMLElement>('.size');
    const toolbar = shadow.querySelector<HTMLElement>('.toolbar');
    const captureButton = shadow.querySelector<HTMLElement>('[data-action="capture"]');
    const cancelButton = shadow.querySelector<HTMLElement>('[data-action="cancel"]');

    if (!selection || !sizeLabel || !toolbar || !captureButton || !cancelButton || !hint) {
      resolve(null);
      return;
    }

    let startX = 0;
    let startY = 0;
    let dragging = false;
    let current: { x: number; y: number; width: number; height: number } | null = null;
    let done = false;

    const cleanup = () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('resize', cancel, true);
      host.remove();
    };

    const finish = (result: CaptureRegion | null, waitForPaint = false) => {
      if (done) return;
      done = true;
      cleanup();
      if (waitForPaint) {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve(result)));
      } else {
        resolve(result);
      }
    };

    const cancel = () => finish(null);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        cancel();
      }
    };

    const positionToolbar = (rect: { x: number; y: number; width: number; height: number }) => {
      toolbar.style.display = 'flex';
      const width = 176;
      const left = Math.min(Math.max(12, rect.x), window.innerWidth - width - 12);
      const below = rect.y + rect.height + 12;
      const top = below + 44 < window.innerHeight ? below : Math.max(12, rect.y - 52);
      toolbar.style.left = `${left}px`;
      toolbar.style.top = `${top}px`;
    };

    const updateSelection = (x: number, y: number) => {
      const left = Math.max(0, Math.min(x, startX));
      const top = Math.max(0, Math.min(y, startY));
      const right = Math.min(window.innerWidth, Math.max(x, startX));
      const bottom = Math.min(window.innerHeight, Math.max(y, startY));
      const width = right - left;
      const height = bottom - top;
      current = { x: left, y: top, width, height };
      selection.style.display = 'block';
      selection.style.left = `${left}px`;
      selection.style.top = `${top}px`;
      selection.style.width = `${width}px`;
      selection.style.height = `${height}px`;
      sizeLabel.textContent = `${Math.round(width)} × ${Math.round(height)}`;
      toolbar.style.display = 'none';
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const path = event.composedPath();
      if (path.some((node) => node instanceof HTMLElement && node.dataset.action)) return;
      event.preventDefault();
      if (done) return;
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      current = { x: startX, y: startY, width: 0, height: 0 };
      hint.style.display = 'none';
      toolbar.style.display = 'none';
      selection.style.display = 'block';
      selection.style.left = `${startX}px`;
      selection.style.top = `${startY}px`;
      selection.style.width = '0px';
      selection.style.height = '0px';
      host.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      event.preventDefault();
      updateSelection(event.clientX, event.clientY);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId);
      if (!current || current.width < 8 || current.height < 8) {
        selection.style.display = 'none';
        current = null;
        hint.style.display = 'flex';
        return;
      }
      positionToolbar(current);
    };

    captureButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!current) return;
      const rect = { ...current };
      finish(
        {
          ...rect,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
        },
        true,
      );
    });

    cancelButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      cancel();
    });

    host.addEventListener('pointerdown', onPointerDown, true);
    host.addEventListener('pointermove', onPointerMove, true);
    host.addEventListener('pointerup', onPointerUp, true);
    host.addEventListener('pointercancel', cancel, true);
    host.addEventListener('contextmenu', (event) => event.preventDefault(), true);
    host.addEventListener('wheel', (event) => event.preventDefault(), {
      capture: true,
      passive: false,
    });
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('resize', cancel, true);

    document.documentElement.appendChild(host);
  });
}
