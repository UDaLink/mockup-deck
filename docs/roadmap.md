# Roadmap

MockupDeck ships in small, useful increments. Dates are targets, not promises; the project is
maintained by volunteers and prioritizes a reliable local-first editor over feature count.

## v0.1 — Foundation

Status: implemented, release candidate.

- Chrome MV3 extension with toolbar/shortcut capture and region selection.
- 14 original device frames: 4 browser windows, 4 laptops, 1 desktop, 4 phones, 2 tablets.
- Canvas editor: multiple devices, position, scale, rotation, opacity, shadow, screen fit.
- Backgrounds: solid, linear gradient, image, transparent; social/store canvas presets.
- PNG (alpha), JPEG and WebP export at 1×–4× or an arbitrary multiplier.
- Local drafts with autosave, IndexedDB assets, `.mockup.json` project import/export.
- English and Simplified Chinese UI.
- Chrome and Edge builds from the same source.

## v0.2 — Editorial layer

- Text overlays: headline, subhead, captions with font, size, weight, color, alignment, letter
  spacing, line height and safe-area guides.
- Logo/watermark image layer with opacity and corner anchoring.
- Template library: named scene presets (App Store, Product Hunt, X/Twitter, LinkedIn, blog hero).
- Per-device crop/zoom controls for the screenshot inside the screen.
- Keyboard nudge/scale/rotate shortcuts and a command palette.

## v0.3 — Production workflow

- Batch export: one scene × multiple canvas ratios × formats in a single job.
- Export presets and remembered export settings.
- Frame pack gallery: import, preview, validate and remove third-party packs from the UI.
- Layer grouping and alignment guides/snapping.
- Project thumbnails and draft management (rename, duplicate, delete, pin).

## v0.4 — Platform reach

- Firefox build and store listing once MV3 APIs used here are stable in Firefox.
- Optional web editor sharing the same `core` and `device-frames` packages.
- CLI renderer (`mockup-deck render scene.json`) for CI-generated marketing assets.
- Public frame contribution guide with an automated contact-sheet check.

## Explicit non-goals

- No cloud rendering, accounts, telemetry or screenshot uploads.
- No `debugger` permission or full-page stitched captures; the extension stays within
  `activeTab` + on-demand injection.
- No redistribution of third-party device artwork.

## How priorities are chosen

1. Correctness and privacy of existing capture/export flows.
2. Gaps that block a complete design-to-export workflow.
3. Contributor experience (frame specs, tests, docs).
4. Distribution reach (Edge, Firefox, web/CLI) once the editor is stable.
