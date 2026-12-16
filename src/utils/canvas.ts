/**
 * Canvas 折线图复用逻辑：画布初始化（微信 / H5）+ 渐变面积 + 折线 + 可选末点。
 * SvgSpark 与 TrendChart 只传配置，不再各自维护一份绘制代码。
 */

type Paint = (ctx: any, width: number, height: number) => void

/** #RRGGBB → rgba()，用于主题色渐变透明化 */
export function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

/** 按平台初始化 canvas，拿到确定尺寸后回调 paint */
export function drawCanvas(instance: any, canvasId: string, paint: Paint): void {
  if (!instance) return

  // #ifdef MP-WEIXIN
  const query: any = uni.createSelectorQuery().in(instance.proxy as any).select(`#${canvasId}`)
  query.fields({ node: true, size: true }).exec((res: any[]) => {
    if (!res[0]) return
    const canvas = res[0].node as any
    const ctx = canvas.getContext('2d')
    const dpr = uni.getSystemInfoSync().pixelRatio
    canvas.width = res[0].width * dpr
    canvas.height = res[0].height * dpr
    ctx.scale(dpr, dpr)
    paint(ctx, res[0].width, res[0].height)
  })
  // #endif

  // #ifdef H5
  const rectQuery: any = uni.createSelectorQuery().in(instance.proxy as any).select(`#${canvasId}`)
  rectQuery.boundingClientRect((rect: any) => {
    const query: any = uni.createSelectorQuery().in(instance.proxy as any).select(`#${canvasId}`)
    query.fields({ node: true, size: true }).exec((res: any[]) => {
      if (!res[0]) return
      const canvas = res[0].node as any
      const ctx = canvas.getContext('2d')
      canvas.width = rect.width
      canvas.height = rect.height
      paint(ctx, rect.width, rect.height)
    })
  }).exec()
  // #endif
}

interface LineOptions {
  points: number[]
  color: string
  fillAlpha?: number
  lineWidth?: number
  padding?: number
  lastDot?: boolean
}

/** 画一条带渐变面积的折线；参数不同即可复用在 sparkline 与趋势图 */
export function paintLine(ctx: any, w: number, h: number, options: LineOptions): void {
  const { points, color, fillAlpha = 0.28, lineWidth = 2, padding = 8, lastDot = false } = options
  if (points.length < 2) return

  const max = Math.max(...points)
  const min = Math.min(...points)
  const range = max - min || 1
  const stepX = w / (points.length - 1)
  const usable = h - padding * 2
  const coords = points.map((v, i) => ({
    x: i * stepX,
    y: padding + (1 - (v - min) / range) * usable,
  }))

  ctx.clearRect(0, 0, w, h)

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, hexToRgba(color, fillAlpha))
  grad.addColorStop(1, hexToRgba(color, 0))
  ctx.beginPath()
  ctx.moveTo(coords[0].x, h)
  coords.forEach((p) => ctx.lineTo(p.x, p.y))
  ctx.lineTo(coords[coords.length - 1].x, h)
  ctx.closePath()
  ctx.fillStyle = grad
  ctx.fill()

  ctx.beginPath()
  coords.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.strokeStyle = color
  ctx.lineWidth = lineWidth
  ctx.lineJoin = 'round'
  ctx.stroke()

  if (lastDot) {
    const last = coords[coords.length - 1]
    ctx.beginPath()
    ctx.arc(last.x - 2, last.y, 3.5, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
  }
}
