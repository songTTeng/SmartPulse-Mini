<template>
  <canvas
    class="trend"
    type="2d"
    :id="canvasId"
    :style="{ width: '100%', height: height + 'rpx' }"
  ></canvas>
</template>

<script setup lang="ts">
import { onMounted, getCurrentInstance } from 'vue'

const props = withDefaults(
  defineProps<{
    points: number[]
    color?: string
    height?: number
  }>(),
  { color: '#2563eb', height: 132 },
)

const canvasId = `trend-${Math.random().toString(36).slice(2, 9)}`

onMounted(() => {
  // #ifdef MP-WEIXIN
  drawWx()
  // #endif
  // #ifdef H5
  drawH5()
  // #endif
})

function drawWx() {
  const ins = getCurrentInstance()
  if (!ins) return
  const query: any = uni
    .createSelectorQuery()
    .in(ins.proxy as any)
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

function drawH5() {
  const ins = getCurrentInstance()
  if (!ins) return
  const rectQuery: any = uni
    .createSelectorQuery()
    .in(ins.proxy as any)
    .select(`#${canvasId}`)
  rectQuery.boundingClientRect((rect: any) => {
    const query: any = uni
      .createSelectorQuery()
      .in(ins.proxy as any)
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
  const pad = 8
  const stepX = w / (pts.length - 1)
  const coords = pts.map((v, i) => ({
    x: i * stepX,
    y: pad + (1 - (v - min) / range) * (h - pad * 2),
  }))

  ctx.clearRect(0, 0, w, h)

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, hexToRgba(props.color, 0.26))
  grad.addColorStop(1, hexToRgba(props.color, 0))
  ctx.beginPath()
  ctx.moveTo(coords[0].x, h)
  coords.forEach((p) => ctx.lineTo(p.x, p.y))
  ctx.lineTo(coords[coords.length - 1].x, h)
  ctx.closePath()
  ctx.fillStyle = grad
  ctx.fill()

  ctx.beginPath()
  coords.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.strokeStyle = props.color
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.stroke()

  const last = coords[coords.length - 1]
  ctx.beginPath()
  ctx.arc(last.x - 2, last.y, 3.5, 0, Math.PI * 2)
  ctx.fillStyle = props.color
  ctx.fill()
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
.trend {
  display: block;
}
</style>
