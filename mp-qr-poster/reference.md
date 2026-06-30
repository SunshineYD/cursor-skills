# 小程序二维码海报 — 技术参考

技术栈：**uni-app 3 · Vue 3 · TypeScript · 微信小程序 · uqrcodejs**

## 双 Canvas 时序

```mermaid
sequenceDiagram
  participant Sheet
  participant QrCanvas as canvas-id 旧 API
  participant Export as type=2d
  participant FS as FileSystemManager

  Sheet->>QrCanvas: uqrcodejs drawCanvas
  QrCanvas-->>Sheet: qrTempPath
  Sheet->>Export: drawImage bg + qr + logo + text
  Export-->>Sheet: posterTempPath
  Sheet->>FS: copyFile 命名
  Sheet->>Sheet: saveImageToPhotosAlbum
```

## 坐标换算

```ts
const SCALE_X = POSTER_WIDTH / WEB_REF_WIDTH
const SCALE_Y = POSTER_HEIGHT / WEB_REF_HEIGHT

const qrX = POSTER_WIDTH - Math.round(webRight * SCALE_X) - Math.round(webQrSize * SCALE_X)
const qrY = POSTER_HEIGHT - Math.round(webBottom * SCALE_Y) - Math.round(webQrSize * SCALE_X)
```

`bottom`/`right`：距海报底边/右边的距离。

## Canvas 2D（uni-app）

```ts
uni.createSelectorQuery().in(component)
  .select('#posterExport')
  .fields({ node: true, size: true })
  .exec((res) => {
    const canvas = res[0].node
    const ctx = canvas.getContext('2d')
    canvas.width = POSTER_WIDTH * EXPORT_SCALE
    canvas.height = POSTER_HEIGHT * EXPORT_SCALE
    ctx.scale(EXPORT_SCALE, EXPORT_SCALE)
  })
```

`canvasToTempFilePath` 传 `canvas` 节点对象，不是 `canvasId`。

## 旧版 QR Canvas

```ts
const ctx = uni.createCanvasContext(canvasId, component)
qr.canvasContext = ctx
await qr.drawCanvas()
await delay(180)
uni.canvasToTempFilePath({ canvasId, width, height, destWidth, destHeight }, component)
```

## Logo

| 方案 | 推荐 |
|------|------|
| uQRCode foregroundImage | 不推荐（SVG/旧 canvas 易失败） |
| 海报 2D 层叠 PNG | **推荐** |

参数对齐 web `logoScale: 0.3`：`logoSize = qrSize * 0.3`，白底圆角 `padding ≈ 4 * CONTENT_SCALE`。

Logo 资源必须 **PNG**；SVG 用 `@resvg/resvg-js-cli` 一次性转换。

## fillText baseline

```ts
ctx.fillText(text, x, qrY + qrSize + gap + fontSize)
```

## EXPORT_SCALE

| SCALE | 524×702 输出 | 说明 |
|-------|--------------|------|
| 3 | ~1572×2106 | 可接受 |
| 6 | ~3144×4212 | 清晰，文件较大 |

## 依赖

```json
"uqrcodejs": "^4.0.7"
```

## 调试

- 布局、生成流程：开发者工具
- 相册权限、扫码、清晰度：**真机**
