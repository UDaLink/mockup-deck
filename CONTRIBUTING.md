# Contributing to MockupDeck

Thanks for taking the time to contribute. This project follows the
[Contributor Covenant](./CODE_OF_CONDUCT.md).

## Development setup

```bash
corepack enable
pnpm install
pnpm dev        # WXT watch mode
pnpm lint
pnpm typecheck
pnpm test
```

Load `apps/extension/.output/chrome-mv3` as an unpacked extension to try your changes.

## Repository conventions

- **Commit messages** follow [Conventional Commits](https://www.conventionalcommits.org/).
  Scopes: `core`, `frames`, `extension`, `docs`, `ci`, `repo`, `release`.
- **Formatting** is enforced by Prettier and ESLint (`pnpm lint`, `pnpm format`).
- **Public API changes** in `packages/core` or `packages/device-frames` require a changeset:
  `pnpm changeset`.
- **Dependency direction** is enforced by review: `core` must not import React, `chrome.*`, or
  `device-frames`; `device-frames` must not import `core` UI code; `extension` may import both.

## Adding a device frame

Frames are generated from declarative specs, so a new device is usually a single file:

1. Add a `FrameSpec` to `packages/device-frames/src/specs/devices.ts` (or `browsers.ts` for
   window chrome), describing geometry (body size, screen rect, corner radii), physical features
   (camera, notch, buttons) and colorways. Add it to the exported specs array in that file.
2. Run `pnpm build:frames`, then `pnpm --filter @mockup-deck/device-frames sheet` and inspect
   `packages/device-frames/preview-sheet.png`.
3. Run `pnpm --filter @mockup-deck/device-frames typecheck` and the core test suite. Add a test if
   the device introduces a new geometry feature.
4. Open the editor, switch to the new frame at several widths and verify screen coverage, rotation,
   shadow and export at 2×.

Frame artwork is fully parametric SVG; there is no hand-authored override directory. If a shape
cannot be expressed with the current compiler, extend `build/svg.ts` instead of pasting third-party
artwork.

## Reporting bugs

Use the issue templates. Include Chrome version, extension version, steps to reproduce, and — if
possible — the exported `.mockup.json` project (strip any private screenshots first).
