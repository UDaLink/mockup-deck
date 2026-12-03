# Architecture

MockupDeck is a Chrome MV3 extension built as a small pnpm monorepo. The guiding rule is that the
**scene, renderer and export pipeline are pure TypeScript** — no `chrome.*`, no React, no DOM
dependency beyond the Canvas 2D API. The extension is a shell around that core.

```
apps/extension          MV3 entrypoints, capture flow, storage, React editor
packages/core           Scene model, geometry, Canvas 2D renderer, encoder
packages/device-frames  Declarative frame specs + SVG compiler + generated catalog
```

## Dependency direction

```
extension  ──▶  core
    │              ▲
    └──────▶  device-frames ──▶ core (types only)
```

- `packages/core` must not import React, `chrome.*`, or `device-frames`.
- `packages/device-frames` may use `core` types, but never the renderer or UI.
- `apps/extension` owns all browser APIs and all React code.

This keeps `core` runnable in Node/Vitest and reusable by a future web editor or CLI.

## Scene model

A `Scene` is a serializable description of the canvas:

```ts
interface Scene {
  version: 1;
  canvas: { width: number; height: number };
  background: SolidBackground | GradientBackground | ImageBackground | TransparentBackground;
  devices: DeviceLayer[];
}
```

A `DeviceLayer` references a frame and an optional screenshot asset:

```ts
interface DeviceLayer {
  id: string;
  frameId: string;
  colorId: string;
  assetId: string | null;
  x: number; // centre, canvas coordinates
  y: number; // centre, canvas coordinates
  width: number; // rendered frame width
  rotation: number; // degrees, clockwise
  opacity: number; // 0…1
  screenFit: 'cover' | 'contain' | 'stretch';
  shadow: { enabled: boolean; blur: number; offsetY: number; opacity: number };
  visible: boolean;
}
```

Assets are intentionally **not** embedded in the scene JSON. The scene stores `assetId`; the
extension keeps blobs in IndexedDB. Portable project files (`.mockup.json`) are the exception: they
embed referenced assets as data URLs so a project can move between machines.

## Coordinate system

- Canvas coordinates start at the top-left of the output image.
- A device layer is positioned by its **centre** (`x`, `y`).
- The frame’s artwork is scaled by `k = layer.width / frame.width`; its height is
  `frame.height * k`.
- The screen rectangle is expressed in frame-local pixels and mapped into **layer-local**
  coordinates for rendering:

  ```ts
  x = -layer.width / 2 + frame.screen.x * k;
  y = -((layer.width / frame.width) * frame.height) / 2 + frame.screen.y * k;
  ```

  The vertical origin uses the scaled **frame height**, not the width. Using width for both axes
  only works for square frames and displaces every phone, tablet, laptop and browser frame.

- Rotation is applied around the layer centre. Hit-testing inverse-rotates the pointer into the
  unrotated box.

## Rendering pipeline

`SceneRenderer` is the only place that paints pixels. Preview and export share it:

1. Size the backing canvas to `canvas × scale`.
2. Paint the background (solid, linear gradient, image cover/contain, or transparent).
3. For each visible device, in array order:
   - `save()`, translate to the layer centre, rotate, translate back.
   - Draw the projection first (shadow alpha follows layer opacity).
   - Rasterize the frame SVG once and cache it by `frameId + colorId + width bucket`.
   - Clip to the screen rectangle (including optional `bottomRadius`), draw the screenshot with the
     requested fit mode, then restore.
   - Draw the frame artwork on top, so bezels, notches, cameras and buttons occlude the screenshot
     exactly as intended.
4. Return the canvas.

The SVG raster cache avoids re-parsing the same frame for every slider tick. Frame SVGs are
generated at intrinsic size and drawn scaled; the renderer never mutates the source SVG.

### Export

`exportScene` computes pixel dimensions from `canvas × multiplier`, rejects outputs above
`MAX_EXPORT_PIXELS` (67,108,864 pixels, i.e. 8192²), and draws through the same renderer. Encoding:

- PNG: lossless, alpha preserved; transparent background exports with alpha.
- JPEG: quality 0–1, flattened onto white because JPEG has no alpha.
- WebP: quality 0–1, alpha preserved.

The canvas limit is deliberately generous for 4× social assets while preventing accidental
multi-gigabyte allocations. The UI surfaces the computed output size before download.

## Device frames

Frames are **parametric SVG**, compiled from declarative specs at build time:

```
specs/types.ts     FrameSpec, colourways, screen rect, feature flags
specs/devices.ts   phones, tablets, laptops, desktop
specs/browsers.ts  Chrome, Safari, Firefox, Edge window chrome
build/svg.ts       token replacement, gradients, masks, shared primitives
build/shell.ts     phone/tablet shell, camera treatments, buttons
build/laptop.ts    lid + deck, notch, hinge
build/desktop.ts   iMac-style bezel/chin/stand
build/browser.ts   tab strip, toolbar, traffic lights, address field
generated/frames.ts  committed output consumed by the extension
```

A spec describes geometry, screen rectangle, radii, colorways and feature switches; the compiler
turns it into one SVG per colourway. `scripts/generate.ts` writes `generated/frames.ts` and a
`preview.html` contact sheet. `scripts/contact-sheet.ts` renders a PNG sheet with Sharp for visual
review.

Frame artwork is original, MIT-licensed work. Product names describe screen geometry only; no
third-party assets are redistributed. Imported user frame packs are stored in IndexedDB and merged
into the runtime catalog, never written into the repository.

### Frame contract

Every frame must provide:

- intrinsic `width` / `height`;
- a `screen` rectangle with corner radius and optional `bottomRadius`;
- at least one colourway with tokens the compiler understands;
- a label in English and Chinese;
- a category used for default-frame selection.

The screen rectangle must sit inside the artwork; the renderer clips to it and paints the frame over
the screenshot, so small overlaps are resolved by the bezel.

## Extension shell

### Capture flow

1. `chrome.action.onClicked` (or `Ctrl+Shift+Y`) fires for the active tab.
2. If the tab is the editor itself, focus it instead of capturing.
3. `chrome.scripting.executeScript` injects `selectCaptureRegion`, a fully self-contained function:
   Shadow DOM overlay, drag to select, live pixel size, Cancel/Capture, Esc to cancel.
4. On confirm the overlay removes itself and waits two animation frames, so the selection UI is not
   in the screenshot.
5. `chrome.tabs.captureVisibleTab` returns the visible viewport at device pixel ratio.
6. `cropToRegion` maps CSS coordinates to bitmap pixels with separate X/Y scale factors and crops
   through `OffscreenCanvas`.
7. The cropped blob is stored in IndexedDB and the editor opens with `?asset=<id>`, which creates a
   fresh scene sized for the screenshot and a sensible default frame.

`activeTab` is only granted after a user gesture (toolbar click or shortcut). No `debugger`
permission, no host permissions, no full-page stitching. Injection failures fall back to opening an
empty editor; capture never blocks on a page that forbids script injection.

### Storage

| Data                          | Location                           | Notes                                           |
| ----------------------------- | ---------------------------------- | ----------------------------------------------- |
| Scene JSON + draft metadata   | `chrome.storage.local`             | ≤30 drafts, validated with `parseScene` on read |
| Screenshot / background blobs | IndexedDB `mockup-deck` / `assets` | keyed by `asset_<uuid>`                         |
| Imported frame packs          | IndexedDB + `chrome.storage.local` | merged into the runtime catalog                 |
| Last opened draft             | `chrome.storage.local`             | restore on editor open                          |

Autosave is debounced in the editor store. Writes are local-only; there is no sync and no server.

### Editor state

Zustand holds the scene, selection, asset list, draft identity, undo/redo stacks (60 entries) and
save timestamp. Actions are coarse-grained (`updateDevice`, `assignAsset`, `setCanvasSize`,
`setBackground`) and accept a `push` flag so continuous slider drags can be coalesced into one undo
entry. The canvas stage is an interaction layer over the renderer; it never owns paint logic.

### Internationalization

- Manifest name/description/action title come from `_locales/{en,zh_CN}/messages.json`.
- UI strings live in `src/locales/en.ts` and `zh.ts`, typed as `Record<MessageKey, string>`.
- `t()` supports `{name}` interpolation; dates and byte sizes use `Intl` formatters.
- Language is chosen from `browser.i18n.getUILanguage()`, with Chinese for `zh*` and English
  otherwise.

## Security and privacy

- Screenshots never leave the machine. No analytics, no remote logging, no network calls.
- `activeTab` + on-demand `scripting` only; no persistent content scripts, no `debugger`.
- Imported project files are validated structurally before use; blob URLs are revoked after load.
- Frame packs are SVG strings rendered through an `<img>`/canvas path, not injected into the DOM.
- The extension requests `unlimitedStorage` only because IndexedDB screenshots can exceed the
  default quota.

## Testing strategy

- `packages/core` unit tests cover geometry, factory defaults, validation and canvas helpers.
- Frame compilation is deterministic; `generated/frames.ts` is reviewed via the contact sheet.
- Extension UI and capture are verified manually in a real Chrome profile because `activeTab`,
  `captureVisibleTab` and extension pages cannot be faithfully exercised in jsdom.
- `pnpm typecheck`, `pnpm test` and `pnpm build` are the required CI gates.

## Extending

- **New frame**: add a `FrameSpec` to `specs/devices.ts` or `specs/browsers.ts`, register it in the
  array, run `pnpm build:frames`, inspect `preview-sheet.png`.
- **New export format**: add an encoder in `core/src/export`, keep the renderer untouched.
- **Text/logo layers**: extend `Scene` with a new layer union and teach the renderer one draw
  branch; do not fork the scene format.
- **Web/CLI target**: reuse `core` + `device-frames` directly; the editor shell is replaceable.
