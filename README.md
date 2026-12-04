# MockupDeck

[![CI](https://github.com/UDaLink/mockup-deck/actions/workflows/ci.yml/badge.svg)](https://github.com/UDaLink/mockup-deck/actions/workflows/ci.yml) [![Release](https://github.com/UDaLink/mockup-deck/actions/workflows/release.yml/badge.svg)](https://github.com/UDaLink/mockup-deck/actions/workflows/release.yml)

**Turn screenshots into polished device mockups — right inside Chrome.**

[中文说明](./README.zh-CN.md) · [Architecture](./docs/architecture.md) · [Contributing](./CONTRIBUTING.md) · [Changelog](./CHANGELOG.md)

MockupDeck is a Chrome extension that captures a page (or your own screenshot), places it inside a
hand-drawn device frame, and exports production-ready PNG / JPEG / WebP at any resolution. It is a
local-first, zero-telemetry alternative to web-based mockup generators: your screenshots never leave
your machine.

## Features

- **One-click capture** — screenshot the visible tab and jump straight into the editor.
- **Region capture** — drag a rectangle after clicking the toolbar icon; the overlay is injected only
  for that user gesture and removes itself before the screenshot is taken.
- **14 built-in frames** — browsers (Chrome, Safari, Firefox, Edge), laptops (MacBook Pro, MacBook
  Air, Surface Laptop), desktop (iMac), phones (iPhone 15 Pro, iPhone SE, Pixel 8, Galaxy S24) and
  tablets (iPad Pro, iPad mini). Semi-realistic, resolution-independent SVG.
- **Composable scenes** — multiple devices, free positioning, scaling, rotation, opacity, shadows.
- **Backgrounds** — solid, linear gradient or image, with canvas-size presets for social and stores.
- **Any export size** — logical canvas plus 1x/2x/3x or an arbitrary multiplier; PNG with alpha,
  quality-controlled JPEG and WebP.
- **Local-first storage** — drafts in `chrome.storage.local`, image blobs in IndexedDB, portable
  `.mockup.json` project files you can commit to your repo.
- **Bilingual UI** — English and Simplified Chinese, following the browser language.

## Install

Prebuilt Chrome and Edge archives are attached to each
[GitHub Release](https://github.com/UDaLink/mockup-deck/releases). Download the archive for your
browser, unzip it, then load the unpacked folder as described below.

### From source

```bash
corepack enable
pnpm install
pnpm build
```

Load the unpacked extension:

1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select `apps/extension/.output/chrome-mv3`.
3. Pin MockupDeck, open any page, click the icon.

For hot-reloading development use `pnpm dev`, which starts WXT in watch mode.

Edge uses the same source: `pnpm build:edge` writes `apps/extension/.output/edge-mv3`, which can be
loaded from `edge://extensions` with Developer mode enabled. `pnpm zip` and `pnpm zip:edge` produce
store-ready archives.

## Project layout

```
apps/extension        Chrome MV3 shell: background capture flow + React editor UI
packages/core         Headless scene model, canvas renderer and export pipeline (zero chrome.*)
packages/device-frames Parametric SVG frame compiler + catalog (contribute frames here)
```

`packages/core` never imports `chrome.*` or React: it can be unit-tested in Node and reused by a web
app or CLI later. See [docs/architecture.md](./docs/architecture.md) for the dependency rules.

## Privacy

MockupDeck is local-first by design: screenshots, drafts and project files stay on your machine.
There are no accounts, analytics or network requests at runtime. Read the full
[privacy policy](./docs/privacy.md).

## Frame licensing

Every frame in this repository is drawn from scratch and shipped under the same MIT license. No
third-party device artwork is redistributed. Product names are used only to describe compatible
screen geometry; MockupDeck is not affiliated with Apple, Google, Microsoft or Samsung. See
[docs/architecture.md#device-frames](./docs/architecture.md#device-frames).

## Roadmap

- [x] v0.1 — capture, editor, 14 frames, export, local projects
- [ ] v0.2 — text overlays, logo/watermark, templates
- [ ] v0.3 — batch export presets, frame pack gallery
- [ ] Firefox distribution, web/CLI renderer

See [docs/roadmap.md](./docs/roadmap.md) for the detailed plan.

## License

[MIT](./LICENSE) © MockupDeck contributors
