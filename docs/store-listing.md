# Chrome Web Store listing kit

Copy and submission notes for a Chrome-first launch. Edge accepts the same package with Edge-specific
metadata; the extension source is identical.

## Identity

- **Name:** MockupDeck — Device Mockup Studio
- **Category:** Productivity
- **Language:** English (primary), Simplified Chinese
- **Homepage:** https://github.com/mockup-deck/mockup-deck
- **Support:** https://github.com/mockup-deck/mockup-deck/issues
- **Privacy policy:** https://github.com/mockup-deck/mockup-deck/blob/main/docs/privacy.md
- **Pricing:** Free, no in-app purchases

## Short description (≤132 characters)

Turn screenshots into polished device mockups inside Chrome. 14 original frames, local-first, PNG/JPEG/WebP export.

## Detailed description (English)

Turn a screenshot into a presentation-ready product shot without leaving Chrome.

MockupDeck captures the visible page (or any region you select) and drops it into an original,
resolution-independent device frame. Adjust the scene, add more devices, and export at exactly the
size you need.

**Made for real workflows**

- Capture the current tab in one click, or drag a precise region first.
- 14 built-in frames: Chrome, Safari, Firefox and Edge browser windows; MacBook Pro 14", MacBook Air
  13", Surface Laptop and iMac 24"; iPhone 15 Pro, iPhone SE, Pixel 8 and Galaxy S24; iPad Pro 11"
  and iPad mini.
- Multi-device scenes with position, scale, rotation, opacity, shadows and screen fit.
- Solid, gradient or image backgrounds; transparent canvas when you need a cutout.
- Export PNG with alpha, quality-controlled JPEG or WebP at 1×–4× or any custom multiplier.
- Drafts autosave locally; portable `.mockup.json` files embed assets for hand-off.

**Local-first by design**
Your screenshots never leave your machine. No account, no cloud rendering, no analytics, no
telemetry. The extension asks for `activeTab` only when you click capture, plus local storage for
drafts and images.

**Original artwork**
Every frame is drawn from scratch and shipped under the MIT license. No third-party device artwork
is redistributed. Product names describe screen geometry only; MockupDeck is not affiliated with
Apple, Google, Microsoft or Samsung.

MockupDeck is open source. Contributions, frame packs and bug reports are welcome on GitHub.

## 详细描述（简体中文）

在 Chrome 里把一张截图变成可以直接交付的产品展示图。

MockupDeck 截取当前网页（或拖拽框选任意区域），放进原创的矢量设备边框中；调整场景、添加多台
设备，并按需要的尺寸导出。

**为真实工作流设计**

- 一键截取当前标签页，或先拖拽框选精确区域。
- 14 款内置边框：Chrome、Safari、Firefox、Edge 浏览器窗口；MacBook Pro 14 英寸、MacBook Air
  13 英寸、Surface Laptop、iMac 24 英寸；iPhone 15 Pro、iPhone SE、Pixel 8、Galaxy S24；
  iPad Pro 11 英寸、iPad mini。
- 多设备场景：位置、缩放、旋转、透明度、投影、屏幕填充方式。
- 纯色、渐变、图片背景；需要抠图时可用透明画布。
- PNG（支持透明）、可调质量 JPEG、WebP，1×–4× 或任意自定义倍率。
- 草稿本地自动保存；`.mockup.json` 工程文件内嵌素材，方便交接。

**本地优先**
截图永远不会离开你的电脑。无账号、无云端渲染、无统计、无遥测。扩展只在你点击截屏时申请
`activeTab`，并用本地存储保存草稿与图片。

**原创素材**
所有边框均为原创绘制，随项目以 MIT 授权，不包含第三方设备素材。产品名称仅用于描述屏幕
几何规格，MockupDeck 与 Apple、Google、Microsoft、Samsung 无隶属关系。

MockupDeck 已开源，欢迎在 GitHub 提交边框、问题与改进。

## Single purpose statement

MockupDeck has one purpose: turn a user-selected screenshot into a device-framed mockup image and
export it locally. Capture, editing and export all serve that single workflow; there is no
unrelated browsing, scraping or advertising functionality.

## Permission justifications

- `activeTab`: required to capture the visible tab only after the user clicks the toolbar action or
  presses the capture shortcut. No standing access to browsing history or page content.
- `scripting`: injects a one-shot region-selection overlay into the active tab after the same
  gesture; the overlay removes itself before the screenshot is taken.
- `storage`: saves draft scenes and settings locally.
- `unlimitedStorage`: screenshot blobs in IndexedDB can exceed the default extension quota.

No host permissions, no `debugger`, no remote code, no network requests.

## Data use disclosures

- Does the extension collect personally identifiable information? **No.**
- Health, financial, authentication, personal communications, location, web history, user activity
  or website content? **No.** The captured image is processed and stored locally only.
- Is data sold or transferred to third parties? **No.**
- Is data used for purposes unrelated to the single purpose? **No.**
- Is data used to determine creditworthiness or for lending? **No.**

Certify the limited-use compliance statement in the Chrome Web Store dashboard.

## Screenshot plan

Store screenshots must be real UI captures, not invented mockups. Required size: 1280×800 or
640×400 PNG/JPEG (no alpha).

1. **Hero — editor with a browser mockup.** A clean editor canvas showing one framed browser
   screenshot, right inspector visible, export button in the header.
2. **Capture flow.** The region overlay with a visible selection and the Capture button.
3. **Multi-device scene.** A phone + laptop arranged on a gradient canvas.
4. **Export dialog.** 2× PNG selected with the output-size summary visible.
5. **Frames grid.** The frame picker with the 14 original frames.

Promotional tile: 440×280 PNG/JPEG, no text near edges. Marquee (optional): 1400×560.

Store icon: use `apps/extension/public/icon/128.png` (128×128).

## Submission checklist

- [ ] `pnpm zip` produces `apps/extension/.output/mockup-deck-0.1.0-chrome.zip`.
- [ ] Load the zip in a clean Chrome profile and complete capture → edit → export.
- [ ] Verify the privacy policy URL is public.
- [ ] Upload screenshots at 1280×800, plus the 440×280 tile.
- [ ] Fill in single purpose, permission justifications and data-use disclosures above.
- [ ] Add Chinese listing localization.
- [ ] For Edge: reuse the package, adjust the store name and repeat the disclosures.

## Edge add-on listing notes

- Name: **MockupDeck — Device Mockup Studio**
- Short description and detailed description: reuse the English copy above.
- Category: Productivity.
- Privacy policy: same URL.
- Package: `pnpm zip:edge` (same source, Edge MV3 build).
