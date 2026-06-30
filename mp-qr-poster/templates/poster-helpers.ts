/**
 * 可复制到业务项目 src/utils/poster/helpers.ts
 * uni-app 微信小程序 · 二维码海报通用工具
 */
import type { ComponentPublicInstance } from 'vue'

export type CanvasHost = ComponentPublicInstance | null | undefined

export type MpCanvas = {
  width: number
  height: number
  getContext: (type: '2d') => CanvasRenderingContext2D
  createImage: () => {
    onload: (() => void) | null
    onerror: (() => void) | null
    src: string
  }
}

type MpImage = ReturnType<MpCanvas['createImage']>

export interface TextSegment {
  text: string
  color: string
}

export function loadCanvasImage(canvas: MpCanvas, src: string): Promise<MpImage> {
  return new Promise((resolve, reject) => {
    const image = canvas.createImage()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export function drawWrappedSegments(
  ctx: CanvasRenderingContext2D,
  segments: TextSegment[],
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  let cursorX = x
  let cursorY = y

  for (const segment of segments) {
    ctx.fillStyle = segment.color
    for (const char of segment.text) {
      if (char === '\n') {
        cursorX = x
        cursorY += lineHeight
        continue
      }
      const charWidth = ctx.measureText(char).width
      if (cursorX > x && cursorX + charWidth > x + maxWidth) {
        cursorX = x
        cursorY += lineHeight
      }
      ctx.fillText(char, cursorX, cursorY)
      cursorX += charWidth
    }
  }
}

export function drawQrLogoOverlay(
  ctx: CanvasRenderingContext2D,
  logoImage: MpImage,
  qrX: number,
  qrY: number,
  qrSize: number,
  options: {
    logoScale?: number
    padding?: number
    borderRadius?: number
  } = {},
) {
  const logoScale = options.logoScale ?? 0.3
  const padding = options.padding ?? 4
  const borderRadius = options.borderRadius ?? 8
  const logoSize = qrSize * logoScale
  const bgSize = logoSize + padding * 2
  const centerX = qrX + qrSize / 2
  const centerY = qrY + qrSize / 2

  drawRoundedRect(ctx, centerX - bgSize / 2, centerY - bgSize / 2, bgSize, bgSize, borderRadius)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.drawImage(
    logoImage as unknown as CanvasImageSource,
    centerX - logoSize / 2,
    centerY - logoSize / 2,
    logoSize,
    logoSize,
  )
}

export function buildPosterFileName(label: string, suffix = '海报'): string {
  const safe = label.trim().replace(/[/\\:*?"<>|]/g, '_') || 'export'
  return `${safe}${suffix}.png`
}

function getMpUserDataPath(): string {
  const wxApi = (globalThis as { wx?: { env?: { USER_DATA_PATH?: string } } }).wx
  const path = wxApi?.env?.USER_DATA_PATH
  if (!path) throw new Error('无法获取 USER_DATA_PATH')
  return path
}

function removeFileIfExists(filePath: string): Promise<void> {
  const fs = uni.getFileSystemManager()
  return new Promise((resolve) => {
    fs.access({
      path: filePath,
      success: () => fs.unlink({ filePath, complete: () => resolve() }),
      fail: () => resolve(),
    })
  })
}

export async function copyPosterToNamedFile(tempFilePath: string, fileName: string): Promise<string> {
  const destPath = `${getMpUserDataPath()}/${fileName}`
  const fs = uni.getFileSystemManager()
  await removeFileIfExists(destPath)
  await new Promise<void>((resolve, reject) => {
    fs.copyFile({ srcPath: tempFilePath, destPath, success: () => resolve(), fail: reject })
  })
  return destPath
}

export async function requestAlbumPermission(): Promise<boolean> {
  try {
    const setting = await uni.getSetting()
    if (setting.authSetting['scope.writePhotosAlbum']) return true
    await uni.authorize({ scope: 'scope.writePhotosAlbum' })
    return true
  } catch {
    return new Promise((resolve) => {
      uni.showModal({
        title: '需要相册权限',
        content: '请开启保存到相册权限，以便下载海报',
        confirmText: '去设置',
        success: (res) => {
          if (!res.confirm) return resolve(false)
          uni.openSetting({
            success: (openRes) => resolve(!!openRes.authSetting['scope.writePhotosAlbum']),
            fail: () => resolve(false),
          })
        },
        fail: () => resolve(false),
      })
    })
  }
}
