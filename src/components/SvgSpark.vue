<template>
  <canvas
    class="spark"
    type="2d"
    :id="canvasId"
    :style="{ width: width + 'rpx', height: height + 'rpx' }"
  ></canvas>
</template>

<script setup lang="ts">
import { onMounted, getCurrentInstance } from 'vue'

const props = withDefaults(
  defineProps<{
    points: number[]
    color?: string
    width?: number
    height?: number
  }>(),
  {
    color: '#2563eb',
    width: 92,
    height: 32,
  },
)

const canvasId = `spark-${Math.random().toString(36).slice(2, 9)}`

onMounted(() => {
  // #ifdef MP-WEIXIN
  drawWxCanvas()
  // #endif
  // #ifdef H5
  drawH5Canvas()
  // #endif
})

function drawWxCanvas() {
  const instance = getCurrentInstance()
  if (!instance) return
  const query: any = uni
    .createSelectorQuery()
    .in(instance.proxy as any)
    .select(`#${canvasId}`)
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
}

function drawH5Canvas() {
  const instance = getCurrentInstance()
  if (!instance) return
  const rectQuery: any = uni
    .createSelectorQuery()
    .in(instance.proxy as any)
    .select(`#${canvasId}`)
  rectQuery.boundingClientRect((rect: any) => {
    const query: any = uni
      .createSelectorQuery()
      .in(instance.proxy as any)
      .select(`#${canvasId}`)
    query.fields({ node: true, size: true }).exec((res: any[]) => {
      if (!res[0]) return
      const canvas = res[0].node as any
      const ctx = canvas.getContext('2d')
      canvas.width = rect.width
      canvas.height = rect.height
      paint(ctx, rect.width, rect.height)
    })
  }).exec()
}

function paint(ctx: any, w: number, h: number) {
  const pts = props.points
  if (!pts.length) return
  const max = Math.max(...pts)
  const min = Math.min(...pts)
  const range = max - min || 1
  const stepX = w / (pts.length - 1)
  const coords = pts.map((v, i) => ({
    x: i * stepX,
    y: h - 4 - ((v - min) / range) * (h - 8),
  }))

  ctx.clearRect(0, 0, w, h)

  // 渐变填充
  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, hexToRgba(props.color, 0.28))
  grad.addColorStop(1, hexToRgba(props.color, 0))
  ctx.beginPath()
  ctx.moveTo(coords[0].x, h)
  coords.forEach((p) => ctx.lineTo(p.x, p.y))
  ctx.lineTo(coords[coords.length - 1].x, h)
  ctx.closePath()
  ctx.fillStyle = grad
  ctx.fill()

  // 折线
  ctx.beginPath()
  coords.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.strokeStyle = props.color
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.stroke()
}

function hexToRgba(hex: string, alpha: number) {
  const h = hex.replace('#', '')
  const r = parseInt(h.slice(0, 2), 16)
  const g = parseInt(h.slice(2, 4), 16)
  const b = parseInt(h.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${alpha})`
}
</script>

<style scoped>
.spark {
  width: 92rpx;
  height: 32rpx;
  display: block;
}
</style>
