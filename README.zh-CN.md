# MockupDeck

[![CI](https://github.com/UDaLink/mockup-deck/actions/workflows/ci.yml/badge.svg)](https://github.com/UDaLink/mockup-deck/actions/workflows/ci.yml) [![Release](https://github.com/UDaLink/mockup-deck/actions/workflows/release.yml/badge.svg)](https://github.com/UDaLink/mockup-deck/actions/workflows/release.yml)

**把截图变成精致的产品展示图 —— 直接在 Chrome 里完成。**

[English](./README.md) · [架构说明](./docs/architecture.md) · [路线图](./docs/roadmap.md) · [参与贡献](./CONTRIBUTING.md) · [更新日志](./CHANGELOG.md)

MockupDeck 是一个 Chrome 扩展：截取网页（或上传自己的截图），套进手绘设备边框，按任意分辨率导出 PNG / JPEG / WebP。它是本地优先、零遥测的样机生成器——截图永远不会离开你的电脑。

## 功能

- **一键截屏**：截取当前标签页可视区域，直接进入编辑器。
- **区域截屏**：点击工具栏图标后拖拽框选；框选浮层仅在这次用户操作时临时注入，并在截图前自动移除。
- **14 款内置边框**：浏览器（Chrome / Safari / Firefox / Edge）、笔记本（MacBook Pro / MacBook Air / Surface Laptop）、台式机（iMac）、手机（iPhone 15 Pro / iPhone SE / Pixel 8 / Galaxy S24）、平板（iPad Pro / iPad mini），半写实风格、矢量无损。
- **自由场景**：多设备、拖拽、缩放、旋转、透明度、投影。
- **背景系统**：纯色、线性渐变、图片背景，内置社媒与商店尺寸预设。
- **任意导出尺寸**：逻辑画布 + 1x/2x/3x 或自定义倍率；PNG（支持透明）、可调质量 JPEG 与 WebP。
- **本地优先存储**：草稿存 `chrome.storage.local`，图片 Blob 存 IndexedDB，支持可移植的 `.mockup.json` 工程文件。
- **中英双语**：跟随浏览器语言，英文为源语言。

## 本地安装

```bash
corepack enable
pnpm install
pnpm build
```

然后打开 `chrome://extensions`，开启「开发者模式」，选择「加载已解压的扩展程序」，指向 `apps/extension/.output/chrome-mv3`。开发时可用 `pnpm dev` 获得热更新。

Edge 复用同一套源码：`pnpm build:edge` 输出到 `apps/extension/.output/edge-mv3`，在 `edge://extensions` 开启开发者模式后加载即可；`pnpm zip` 与 `pnpm zip:edge` 生成商店安装包。

## 目录结构

```
apps/extension         Chrome MV3 外壳：截图流程 + React 编辑器
packages/core          无头场景模型、Canvas 渲染器、导出管线（不依赖 chrome.*）
packages/device-frames 参数化 SVG 边框编译器 + 设备目录（社区贡献入口）
```

## 隐私

MockupDeck 采用本地优先设计：截图、草稿和工程文件都留在你的电脑上，无账号、无统计、运行时不发起网络请求。完整说明见[隐私政策](./docs/privacy.md)。

## 边框授权

仓库内所有边框均为原创绘制，随项目以 MIT 授权，不包含任何第三方设备素材。产品名称仅用于描述屏幕几何规格，MockupDeck 与 Apple、Google、Microsoft、Samsung 无隶属关系，详见 [架构说明](./docs/architecture.md#device-frames)。

## 路线图

- [x] v0.1 —— 截屏、编辑器、14 款边框、PNG/JPEG/WebP 导出、本地工程
- [ ] v0.2 —— 文字层、Logo/水印、模板
- [ ] v0.3 —— 批量导出预设、边框包商店
- [ ] Firefox 分发、Web/CLI 渲染器

详见 [docs/roadmap.md](./docs/roadmap.md)。

## 许可证

[MIT](./LICENSE) © MockupDeck contributors
