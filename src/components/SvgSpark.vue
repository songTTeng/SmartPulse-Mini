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
import { drawCanvas, paintLine } from '@/utils/canvas'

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
  drawCanvas(getCurrentInstance(), canvasId, (ctx, w, h) => {
    paintLine(ctx, w, h, {
      points: props.points,
      color: props.color,
      fillAlpha: 0.28,
      lineWidth: 1.6,
      padding: 4,
    })
  })
})
</script>

<style lang="scss" scoped>
.spark {
  width: 92rpx;
  height: 32rpx;
  display: block;
}
</style>
