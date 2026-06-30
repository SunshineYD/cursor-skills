/**
 * 可复制到业务项目 src/utils/{feature}PosterLayout.ts
 * 海报尺寸与 QR 区坐标（从 PC web 设计稿等比换算）
 */
export const POSTER_WIDTH = 524
export const POSTER_HEIGHT = 702

/** PC / web 海报设计稿基准尺寸 */
export const WEB_REF_WIDTH = 398
export const WEB_REF_HEIGHT = 532

export const CONTENT_SCALE = POSTER_WIDTH / WEB_REF_WIDTH
/** 导出清晰度倍率：预览与保存使用同一导出图 */
export const EXPORT_SCALE = 6

export const POSTER_BG = '/static/images/{domain}/poster-{feature}-bg.png'

export const POSTER_MAIN_INFO = {
  top: 112,
  left: 80,
  maxWidth: 370,
} as const

/**
 * web `.poster-qrcode-box` 典型值 @398×532：
 *   width/height: 122px; bottom: 95px; right: 63px
 */
export const POSTER_QR = {
  size: Math.round(122 * (POSTER_WIDTH / WEB_REF_WIDTH)),
  bottom: Math.round(95 * (POSTER_HEIGHT / WEB_REF_HEIGHT)),
  right: Math.round(63 * (POSTER_WIDTH / WEB_REF_WIDTH)),
} as const

export const QR_LOGO_SCALE = 0.3

export function getQrLogoPath(): string {
  return '/static/images/{domain}/qr-logo.png'
}

/** web bottom/right → canvas qrX/qrY */
export function getPosterQrPosition() {
  const { size, bottom, right } = POSTER_QR
  return {
    x: POSTER_WIDTH - right - size,
    y: POSTER_HEIGHT - bottom - size,
    size,
  }
}
