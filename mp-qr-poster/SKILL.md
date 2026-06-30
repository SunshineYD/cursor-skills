---
name: mp-qr-poster
description: >-
  Implements WeChat mini program QR code poster generation in uni-app (Vue 3 +
  TypeScript, Canvas 2D + uqrcodejs), including preview, high-DPI export, center
  logo, and album save. Use when building any MP poster with QR, migrating from
  PC web posters (html2canvas/vue-qr), or debugging canvas, QR, logo, layout,
  or saveImageToPhotosAlbum issues. Tech stack: uni-app 3, Vue 3 Composition API,
  Pinia-compatible patterns, Sass, mp-weixin.
---

# 小程序二维码海报（uni-app）

在 **uni-app 微信小程序**（Vue 3 + TypeScript）中生成「背景图 + 动态文案 + 二维码」海报。与 **PC 端 DOM + html2canvas** 方案分离实现。

## 何时读本文

- 新增任意二维码海报（邀请图、会员卡、班级码等）
- 从 PC `vue-qr` / `html2canvas` 迁移或视觉对齐
- 修复：无 logo、模糊、布局错位、保存相册失败

- 技术细节 → [reference.md](reference.md)
- 目录脚手架 → [examples.md](examples.md)
- 可复用 TS 片段 → [templates/](templates/)（`poster-helpers.ts`、`poster-qr.example.ts`、`poster-layout.example.ts`）

## 核心架构（四层）

```
Sheet 弹层（预览 + 下载 + 隐藏 canvas）
posterCanvas.ts   — Canvas 2D 合成导出
posterQr.ts       — 旧版 canvas 仅画 QR
posterLayout.ts   — 尺寸、坐标、缩放常量
```

| 层 | 技术 |
|----|------|
| Layout | 常量集中；web 设计稿 → MP 等比换算 |
| QR | `uqrcodejs` + `uni.createCanvasContext` |
| Canvas | `type="2d"` + `createImage()`；logo 在海报层叠 PNG |
| Sheet | `v-if` 懒挂载；预览路径 = 导出路径 |

**铁律：两个 canvas。** QR 用旧 context，海报用 2D node。

## PC vs 小程序

| 能力 | PC Web | 微信小程序 |
|------|--------|------------|
| 版式 | HTML + CSS | 背景 PNG + 坐标绘制 |
| 二维码 | `vue-qr` | `uqrcodejs` → temp 文件 |
| 导出 | `html2canvas` | `canvasToTempFilePath`（2D） |
| Logo | `logoSrc` in QR | **海报层 PNG 叠层** |
| 下载 | `<a download>` | `copyFile` + `saveImageToPhotosAlbum` |
| 清晰度 | `devicePixelRatio` | `POSTER_EXPORT_SCALE` |

不要在小程序复刻 `html2canvas`。

## 实现清单

### 1. Layout

```ts
export const POSTER_WIDTH = 524
export const POSTER_HEIGHT = 702
export const WEB_REF_WIDTH = 398   // PC 设计稿宽
export const WEB_REF_HEIGHT = 532  // PC 设计稿高
export const CONTENT_SCALE = POSTER_WIDTH / WEB_REF_WIDTH
export const EXPORT_SCALE = 6

// webPx → mpPx: Math.round(web * CONTENT_SCALE) 或按高用 POSTER_HEIGHT/WEB_REF_HEIGHT
```

### 2. QR

- `npm i uqrcodejs`
- Hook `UQRCode.loadImage` → `uni.getImageInfo`
- `errorCorrectLevel = H`；draw 后 delay ~180ms 再导出
- **不在 QR canvas 叠 logo**（SVG/旧 API 不可靠）

### 3. Canvas 合成

```ts
canvas.width = POSTER_WIDTH * EXPORT_SCALE
ctx.scale(EXPORT_SCALE, EXPORT_SCALE)
// bg → qr → logo overlay → text
```

工具函数见 `templates/poster-helpers.ts`：`loadCanvasImage`、`drawRoundedRect`、`drawWrappedSegments`、`drawQrLogoOverlay`、`copyPosterToNamedFile`。

### 4. Sheet

- `v-if="visible"`；`getCurrentInstance().proxy` 给 `createSelectorQuery().in()`
- TabBar 页：`hideTabBar` / `showTabBar`
- `refreshToken` 防竞态

### 5. 权限与下载

`manifest.json` → `scope.writePhotosAlbum`

```ts
await copyPosterToNamedFile(tempPath, `${label}海报`)
await uni.saveImageToPhotosAlbum({ filePath: namedPath })
```

## 与 PC 对齐

1. 读 PC 组件 CSS 像素（`width/height/top/left/bottom/right`）
2. Figma 背景导出尺寸 = `POSTER_WIDTH/HEIGHT`
3. 换算后真机微调 QR 区与文案行高
4. web `<br/>` → canvas segment `\n`

## 文件命名（新业务）

```
src/utils/{feature}PosterLayout.ts
src/utils/{feature}PosterCanvas.ts
src/utils/{feature}Qr.ts
src/components/.../Download{Feature}Sheet.vue
src/static/images/.../poster-{feature}-bg.png
```

## 验收

- [ ] 点击后才生成
- [ ] 预览 = 保存同图
- [ ] 真机可扫码、logo 可见
- [ ] 相册权限有引导
- [ ] 自定义文件名
- [ ] 与 PC 视觉对齐（允许少量像素差）
