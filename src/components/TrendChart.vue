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
import { drawCanvas, paintLine } from '@/utils/canvas'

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
  drawCanvas(getCurrentInstance(), canvasId, (ctx, w, h) => {
    paintLine(ctx, w, h, {
      points: props.points,
      color: props.color,
      fillAlpha: 0.26,
      lineWidth: 2,
      padding: 8,
      lastDot: true,
    })
  })
})
</script>

<style lang="scss" scoped>
.trend {
  display: block;
}
</style>
