# Privacy Policy

**MockupDeck does not collect, transmit, sell or share personal data.**

MockupDeck is a local-first Chrome extension. Everything it needs to work happens on your device.

## What the extension accesses

| Permission         | Why it is needed                                                                            | Where data goes                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `activeTab`        | Temporarily access the page you explicitly capture from the toolbar or a keyboard shortcut. | The visible viewport is captured in memory and cropped locally. It is never uploaded.                          |
| `scripting`        | Inject the one-shot region-selection overlay into that tab after a user gesture.            | The overlay runs in the page, removes itself before capture, and sends only a rectangle back to the extension. |
| `storage`          | Persist draft scenes, settings and the last-opened draft.                                   | `chrome.storage.local`, on your device.                                                                        |
| `unlimitedStorage` | Keep screenshot blobs in IndexedDB without hitting the default quota.                       | IndexedDB `mockup-deck`, on your device.                                                                       |

There are no host permissions, no persistent content scripts, no `debugger` permission and no
background network requests.

## Data collection and sharing

- No analytics, crash reporting, telemetry or advertising identifiers.
- No account, sign-in or cloud sync.
- Screenshots, drafts, project files and imported frame packs stay in local browser storage until
  you delete them.
- Nothing is sold or shared with third parties because nothing is collected.

## Data retention and deletion

- Delete individual screenshots with the trash button in the editor’s asset panel.
- Delete drafts from the draft menu; project files live wherever you saved them.
- Removing the extension from `chrome://extensions` deletes its `chrome.storage.local` and
  IndexedDB data with the browser profile’s normal uninstall cleanup.
- Browser profile backups may retain extension storage according to your browser/OS backup policy;
  MockupDeck has no server copy to delete.

## Network activity

The extension ships no remote code and makes no outbound requests at runtime. Frame artwork is
compiled into the package. A future optional feature that needs the network would require an
explicit policy update and user consent before release.

## Contact

Questions about this policy: open a GitHub Discussion or a private security advisory at
<https://github.com/mockup-deck/mockup-deck/security/advisories/new>.

_Last updated: 2026-12-04._
