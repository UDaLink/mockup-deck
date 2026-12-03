# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-03

### Added

- Chrome MV3 extension shell with toolbar action and `Ctrl+Shift+Y` / `Cmd+Shift+Y` shortcut.
- Region capture: Shadow DOM overlay, drag selection, Esc cancel, DPR-aware cropping through
  `captureVisibleTab` + `OffscreenCanvas`, and automatic editor hand-off.
- 14 original parametric SVG device frames: Chrome, Safari, Firefox, Edge browser windows;
  MacBook Pro 14", MacBook Air 13", Surface Laptop, iMac 24"; iPhone 15 Pro, iPhone SE, Pixel 8,
  Galaxy S24; iPad Pro 11", iPad mini.
- Scene model and Canvas 2D renderer shared by preview and export.
- Editor: asset library, multi-device layers, frame/color switching, width, rotation, opacity,
  screen fit, shadow controls, layer order, duplicate/delete, undo/redo.
- Canvas presets and solid / gradient / image / transparent backgrounds.
- PNG, JPEG and WebP export at 1×–4× or a custom multiplier, with output-size preview.
- Local-first persistence: drafts in `chrome.storage.local`, assets in IndexedDB, portable
  `.mockup.json` project files.
- English and Simplified Chinese UI plus localized manifest strings.
- pnpm workspace with `@mockup-deck/core`, `@mockup-deck/device-frames` and
  `@mockup-deck/extension`; Vitest suite, TypeScript, ESLint, Prettier, Changesets and
  commitlint hooks.

### Fixed

- Screen rectangles are positioned against the scaled frame height; non-square frames no longer
  paint the screenshot above the device body.
- Switching frames refits the device to the canvas instead of preserving an unusable width from
  the previous aspect ratio.

[0.1.0]: https://github.com/mockup-deck/mockup-deck/releases/tag/v0.1.0
