<template>
  <view class="tabbar">
    <view
      v-for="item in tabs"
      :key="item.key"
      class="tab"
      :class="{ 'tab--mid': item.mid }"
      @click="onSwitch(item)"
    >
      <view v-if="item.mid" class="tab__mid">
        <image class="tab__mid-icon" :src="icon('robot', '#ffffff', false)" mode="aspectFit" />
      </view>
      <block v-else>
        <image class="tab__icon" :src="tabIcon(item.icon, active === item.key)" mode="aspectFit" />
        <text class="tab__label" :class="{ 'tab__label--on': active === item.key }">{{ item.label }}</text>
      </block>
    </view>
  </view>
</template>

<script setup lang="ts">
import { icon, tabIcon } from '@/utils/icon'

const props = defineProps<{
  active: 'workbench' | 'monitor' | 'business' | 'mine' | 'ai'
}>()

const tabs = [
  { key: 'workbench', label: '工作台', icon: 'home', url: '/pages/workbench/workbench', mid: false },
  { key: 'monitor', label: '监控', icon: 'monitor', url: '/pages/monitor/monitor', mid: false },
  { key: 'ai', label: 'AI 助手', icon: 'robot', url: '/pages/ai-chat/ai-chat', mid: true },
  { key: 'business', label: '业务', icon: 'grid', url: '/pages/business/business', mid: false },
  { key: 'mine', label: '我的', icon: 'user', url: '/pages/mine/mine', mid: false },
]

function onSwitch(item: (typeof tabs)[number]) {
  if (item.key === props.active) return
  uni.reLaunch({ url: item.url })
}
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.tabbar > .tab > .tab__label / .tab__mid */
.tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  /* 高度统一取全局变量，和 PagedList 的底部占位共用同一数值 */
  height: var(--tabbar-h);
  padding-bottom: env(safe-area-inset-bottom);
  display: flex;
  align-items: center;
  justify-content: space-around;
  background: rgba(255, 255, 255, 0.96);
  border-top: 1rpx solid rgba(24, 48, 88, 0.07);
  box-shadow: 0 -6rpx 40rpx rgba(21, 36, 61, 0.05);
  z-index: 999;

  .tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;

    /* 图标与文字间距：标签上边距替代 gap，中间凸起项无文字不受影响 */
    .tab__icon {
      width: 40rpx;
      height: 40rpx;
    }

    .tab__label {
      font-size: 20rpx;
      color: #93a3b8;
      margin-top: 6rpx;

      &--on {
        color: #2563eb;
        font-weight: 600;
      }
    }

    .tab__mid {
      width: 88rpx;
      height: 88rpx;
      border-radius: 50%;
      background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: -36rpx;
      box-shadow: 0 16rpx 36rpx rgba(22, 41, 92, 0.32), 0 0 0 8rpx #ffffff;
    }

    .tab__mid-icon {
      width: 44rpx;
      height: 44rpx;
    }
  }
}
</style>
