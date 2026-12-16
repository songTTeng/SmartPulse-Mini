<script setup lang="ts">
// App 根组件：小程序生命周期钩子
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'

onLaunch(() => {
  console.log('[SmartPulse Mini] App Launch')
})

onShow(() => {
  console.log('[SmartPulse Mini] App Show')
})

onHide(() => {
  console.log('[SmartPulse Mini] App Hide')
})
</script>

<style lang="scss">
/* 全局样式在 styles.scss 中统一维护 */
</style>
