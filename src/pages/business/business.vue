<template>
  <view class="page">
    <view class="status-bar"></view>

    <view class="nav">
      <text class="nav__title">业务中心</text>
      <view class="nav__act">
        <image class="nav-icon" :src="icon('search', '#5f718c', false)" mode="aspectFit" />
      </view>
    </view>

    <scroll-view scroll-y class="scroll-y">
      <view class="body">
        <!-- 状态筛选 -->
        <view class="seg">
          <view
            v-for="f in filters"
            :key="f.key"
            class="seg__item"
            :class="{ 'seg__item--on': current === f.key }"
            @click="current = f.key"
          >{{ f.label }}</view>
        </view>

        <!-- 工单列表 -->
        <view class="wo card" v-for="wo in filteredOrders" :key="wo.id">
          <view class="wo__head">
            <text class="num wo__id">{{ wo.id }}</text>
            <text class="tag" :class="`tag--${statusType(wo.status)}`">{{ wo.statusText }}</text>
          </view>
          <view class="wo__name">{{ wo.name }}</view>
          <view class="wo__sub">{{ wo.type }} · {{ wo.time }}</view>
          <view class="wo__prog"><view class="wo__prog-fill" :style="{ width: wo.progress + '%' }"></view></view>
          <view class="wo__foot">
            <text>处理进度</text>
            <text class="num">{{ wo.progress }}%</text>
          </view>
        </view>

        <!-- 更多业务 -->
        <view class="sec-h">
          <text class="sec-h__title">更多业务</text>
        </view>
        <view class="quick card">
          <view class="quick__item" v-for="q in moreEntries" :key="q.key">
            <view class="quick__ic" :class="`quick__ic--${q.gradient}`">
              <image class="quick__img" :src="icon(q.icon, '#ffffff', false)" mode="aspectFit" />
            </view>
            <text class="quick__label">{{ q.label }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="fab" @click="onAdd">
      <image class="fab__icon" :src="icon('plus', '#ffffff', false)" mode="aspectFit" />
    </view>

    <TabBar active="business" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TabBar from '@/components/TabBar.vue'
import { icon } from '@/utils/icon'
import { workOrders as mockOrders } from '@/api/mock'

const filters = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'doing', label: '进行中' },
  { key: 'done', label: '已完成' },
]
const current = ref('all')
const orders = ref(mockOrders)

const filteredOrders = computed(() => {
  if (current.value === 'all') return orders.value
  return orders.value.filter((o) => o.status === current.value)
})

const moreEntries = [
  { key: 'device', label: '设备台账', icon: 'box', gradient: 'blue' },
  { key: 'energy', label: '能耗总览', icon: 'energy', gradient: 'amber' },
  { key: 'quality', label: '质检记录', icon: 'quality', gradient: 'green' },
  { key: 'plan', label: '计划看板', icon: 'calendar', gradient: 'purple' },
]

function statusType(status: string) {
  const map: Record<string, string> = {
    urgent: 'red',
    doing: 'blue',
    pending: 'amber',
    done: 'green',
  }
  return map[status] || 'blue'
}

function onAdd() {
  uni.showToast({ title: '演示模式：新建工单请在 Web 端操作', icon: 'none' })
}
</script>

<style scoped>
.body { padding: 0 30rpx 180rpx; }
.nav-icon { width: 38rpx; height: 38rpx; }

.seg {
  display: flex;
  gap: 12rpx;
  margin: 8rpx 0 26rpx;
}
.seg__item {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 22rpx;
  color: #5f718c;
  background: #ffffff;
  border: 1rpx solid rgba(24, 48, 88, 0.08);
  border-radius: 20rpx;
}
.seg__item--on {
  background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
  color: #ffffff;
  font-weight: 600;
  border-color: transparent;
  box-shadow: 0 12rpx 28rpx rgba(22, 41, 92, 0.24);
}

.wo {
  padding: 26rpx;
  margin-bottom: 20rpx;
}
.wo__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.wo__id {
  font-size: 21rpx;
  color: #5f718c;
  letter-spacing: 1rpx;
}
.wo__name {
  font-size: 27rpx;
  font-weight: 600;
  color: #15243d;
  margin-top: 18rpx;
}
.wo__sub {
  font-size: 19rpx;
  color: #93a3b8;
  margin-top: 8rpx;
}
.wo__prog {
  height: 8rpx;
  border-radius: 8rpx;
  background: rgba(24, 48, 88, 0.08);
  margin-top: 22rpx;
  overflow: hidden;
}
.wo__prog-fill {
  height: 100%;
  border-radius: 8rpx;
  background: linear-gradient(90deg, #2563eb, #0e9aa7);
}
.wo__foot {
  display: flex;
  justify-content: space-between;
  margin-top: 12rpx;
  font-size: 18rpx;
  color: #93a3b8;
}

.quick {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 22rpx 8rpx;
  padding: 24rpx 16rpx;
}
.quick__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14rpx;
}
.quick__ic {
  width: 80rpx;
  height: 80rpx;
  border-radius: 26rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 12rpx 28rpx rgba(21, 36, 61, 0.14);
}
.quick__img { width: 38rpx; height: 38rpx; }
.quick__ic--blue { background: linear-gradient(135deg, #2563eb, #60a5fa); }
.quick__ic--amber { background: linear-gradient(135deg, #d97706, #f5b74b); }
.quick__ic--green { background: linear-gradient(135deg, #0f9d76, #34d399); }
.quick__ic--purple { background: linear-gradient(135deg, #7c3aed, #a78bfa); }
.quick__label { font-size: 20rpx; color: #5f718c; }

.fab {
  position: fixed;
  right: 32rpx;
  bottom: 148rpx;
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 40rpx rgba(22, 41, 92, 0.34), 0 0 0 8rpx #ffffff;
  z-index: 998;
}
.fab__icon { width: 40rpx; height: 40rpx; }
</style>
