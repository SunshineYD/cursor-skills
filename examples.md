# 新项目脚手架

在任意 uni-app（Vue 3 + TS）小程序中按此结构落地，与具体业务仓库无关。

## 推荐目录

```
src/
├── utils/
│   ├── poster/
│   │   └── helpers.ts          # templates/poster-helpers.ts
│   ├── {feature}PosterLayout.ts  # templates/poster-layout.example.ts
│   ├── {feature}Qr.ts            # templates/poster-qr.example.ts
│   └── {feature}PosterCanvas.ts
├── components/
│   └── {domain}/
│       ├── {Feature}PosterButton.vue   # 可选入口
│       └── Download{Feature}Sheet.vue
└── static/images/{domain}/
    ├── poster-{feature}-bg.png
    └── qr-logo.png                 # 必须 PNG
```

## Sheet 最小挂载

```vue
<script setup lang="ts">
import { ref } from 'vue'
import DownloadXxxSheet from '@/components/xxx/DownloadXxxSheet.vue'

const sheetVisible = ref(false)

function openPoster() {
  sheetVisible.value = true
}
</script>

<template>
  <button @tap="openPoster">下载海报</button>
  <DownloadXxxSheet
    v-if="sheetVisible"
    v-model:visible="sheetVisible"
    :qr-payload="..."
    :file-label="..."
  />
</template>
```

## 隐藏双 Canvas（Sheet 内）

```vue
<canvas
  :canvas-id="ids.qr"
  :id="ids.qr"
  class="hidden-canvas"
  :style="{ width: qrSize + 'px', height: qrSize + 'px' }"
/>
<canvas
  :canvas-id="ids.export"
  :id="ids.export"
  type="2d"
  class="hidden-canvas"
  :style="{ width: exportW + 'px', height: exportH + 'px' }"
/>
```

```scss
.hidden-canvas {
  position: fixed;
  left: -9999px;
  top: -9999px;
  opacity: 0;
  pointer-events: none;
}
```

## 生成流程伪代码

```ts
async function generatePoster(component) {
  await drawQr(ids.qr, qrUrl, qrPixelSize, component)
  const qrPath = await qrToTempFile(ids.qr, qrPixelSize, component)
  return exportPoster({
    component,
    qrPath,
    drawContent: (ctx, assets) => { /* 业务文案 */ },
  })
}
```

## PC 对照物（放在业务仓库即可）

```
docs/reference/web-{feature}-poster.vue   # PC html2canvas 版
```

Agent 读取 PC 文件的 **computed 样式像素** 填入 `*PosterLayout.ts`。

## 多海报并存

- 每个 feature 独立 canvas `id`（如 `posterQr_classCode` / `posterExport_classCode`）
- 或 Sheet `v-if` 卸载时销毁，复用同一 id

## manifest 片段

```json
{
  "mp-weixin": {
    "permission": {
      "scope.writePhotosAlbum": {
        "desc": "用于保存海报图片到相册"
      }
    }
  }
}
```
