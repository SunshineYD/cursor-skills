/**
 * 可复制到业务项目 src/utils/{feature}Qr.ts
 * 旧版 canvas 生成二维码 → 临时图片（logo 请在海报 2D 层叠，见 poster-helpers.ts）
 *
 * 依赖：npm i uqrcodejs
 * 配合：*PosterLayout.ts 中的 POSTER_QR.size、EXPORT_SCALE
 */
// @ts-expect-error uqrcodejs 无类型声明
import UQRCode from 'uqrcodejs'

import type { ComponentPublicInstance } from 'vue'
import { EXPORT_SCALE, POSTER_QR } from './{feature}PosterLayout'

const QR_DRAW_DELAY_MS = 180

export type QrCanvasHost = ComponentPublicInstance | null | undefined

let loadImageHookInstalled = false

function ensureUqrcodeLoadImage() {
  if (loadImageHookInstalled) return
  loadImageHookInstalled = true

  const loadImage = (src: string) =>
    new Promise<string>((resolve, reject) => {
      uni.getImageInfo({
        src,
        success: (res) => resolve(res.path),
        fail: reject,
      })
    })

  UQRCode.loadImage = loadImage
  UQRCode.prototype.loadImage = loadImage
}

/** QR canvas 物理像素边长 = 逻辑边长 × 导出倍率 */
export const POSTER_QR_PIXEL_SIZE = POSTER_QR.size * EXPORT_SCALE

export async function drawPosterQr(
  canvasId: string,
  text: string,
  pixelSize: number,
  component?: QrCanvasHost,
): Promise<void> {
  ensureUqrcodeLoadImage()

  const qr = new UQRCode()
  qr.data = text
  qr.size = pixelSize
  qr.margin = 1
  qr.errorCorrectLevel = UQRCode.errorCorrectLevel.H
  qr.make()

  const ctx = uni.createCanvasContext(canvasId, component ?? undefined)
  qr.canvasContext = ctx
  await qr.drawCanvas()

  await new Promise<void>((resolve) => {
    setTimeout(resolve, QR_DRAW_DELAY_MS)
  })
}

export function qrCanvasToTempFile(
  canvasId: string,
  pixelSize: number,
  component?: QrCanvasHost,
): Promise<string> {
  return new Promise((resolve, reject) => {
    uni.canvasToTempFilePath(
      {
        canvasId,
        width: pixelSize,
        height: pixelSize,
        destWidth: pixelSize * 2,
        destHeight: pixelSize * 2,
        success: (res) => resolve(res.tempFilePath),
        fail: reject,
      },
      component ?? undefined,
    )
  })
}

/** 一步：绘制并导出 QR 临时路径 */
export async function generateQrTempPath(
  canvasId: string,
  text: string,
  component?: QrCanvasHost,
): Promise<string> {
  const pixelSize = POSTER_QR_PIXEL_SIZE
  await drawPosterQr(canvasId, text, pixelSize, component)
  return qrCanvasToTempFile(canvasId, pixelSize, component)
}
