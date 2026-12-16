<template>
  <view class="page page--fixed">
    <view class="status-bar"></view>

    <view class="nav">
      <text class="nav__title">业务中心</text>
      <view class="nav__act">
        <image class="nav-icon" :src="icon('search', '#5f718c', false)" mode="aspectFit" />
      </view>
    </view>

    <!-- 分页列表：根节点 flex:1 占满 nav 与 TabBar 之间的剩余高度 -->
    <PagedList
      ref="listRef"
      class="orders"
      :loader="loader"
      :page-size="8"
      key-field="id"
      empty-text="暂无工单数据"
      @loaded="onLoaded"
    >
      <!-- 筛选栏放 header：在滚动区外，固定不随列表滚动 -->
      <template #header>
        <view class="seg">
          <view
            v-for="f in filters"
            :key="f.key"
            class="seg__item"
            :class="{ 'seg__item--on': current === f.key }"
            @click="onFilter(f.key)"
          >{{ f.label }}</view>
        </view>
      </template>

      <!-- 单条工单：由调用方决定长什么样，组件只管取数与分页 -->
      <template #item="{ item }">
        <view class="wo card">
          <view class="wo__head">
            <text class="num wo__id">{{ item.id }}</text>
            <text class="tag" :class="`tag--${statusType(item.status)}`">{{ item.statusText }}</text>
          </view>
          <view class="wo__name">{{ item.name }}</view>
          <view class="wo__sub">{{ item.type }} · {{ item.time }}</view>
          <view class="wo__prog"><view class="wo__prog-fill" :style="{ width: item.progress + '%' }"></view></view>
          <view class="wo__foot">
            <text>处理进度</text>
            <text class="num">{{ item.progress }}%</text>
          </view>
        </view>
      </template>

      <template #footer>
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
      </template>
    </PagedList>

    <view class="fab" @click="onAdd">
      <image class="fab__icon" :src="icon('plus', '#ffffff', false)" mode="aspectFit" />
    </view>

    <TabBar active="business" />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TabBar from '@/components/TabBar.vue'
import PagedList from '@/components/PagedList.vue'
import { icon } from '@/utils/icon'
import { api } from '@/api'
import type { PageParams } from '@/api'

const filters = [
  { key: 'all', label: '全部' },
  { key: 'pending', label: '待处理' },
  { key: 'doing', label: '进行中' },
  { key: 'done', label: '已完成' },
]
const current = ref('all')
const listRef = ref<InstanceType<typeof PagedList> | null>(null)

// loader 固定引用，内部读 current.value；筛选变化时由 onFilter 触发 reset 重新取第一页
const loader = ({ page, pageSize }: PageParams) => api.workOrderPage(page, pageSize, current.value)

const moreEntries = [
  { key: 'device', label: '设备台账', icon: 'box', gradient: 'blue' },
  { key: 'energy', label: '能耗总览', icon: 'energy', gradient: 'amber' },
  { key: 'quality', label: '质检记录', icon: 'quality', gradient: 'green' },
  { key: 'plan', label: '计划看板', icon: 'calendar', gradient: 'purple' },
]

function onFilter(key: string) {
  if (current.value === key) return
  current.value = key
  listRef.value?.reset()
  listRef.value?.scrollToTop()
}

function onLoaded({ total }: { total: number }) {
  console.log('[business] 工单总数', total)
}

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

<style lang="scss" scoped>
/* 逐层嵌套：.page > .nav/.orders/.fab；.orders > .seg/.wo/.quick */
.page {
  .nav {
    .nav__act {
      .nav-icon { width: 38rpx; height: 38rpx; }
    }
  }

  .orders {
    padding: 0 30rpx;

    .seg {
      display: flex;
      margin: 8rpx 0 26rpx;

      .seg__item {
        flex: 1;
        text-align: center;
        padding: 16rpx 0;
        font-size: 22rpx;
        color: #5f718c;
        background: #ffffff;
        border: 1rpx solid rgba(24, 48, 88, 0.08);
        border-radius: 20rpx;

        /* 原 gap:12rpx —— 由后续项左边距承担 */
        & + & { margin-left: 12rpx; }

        &.seg__item--on {
          background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
          color: #ffffff;
          font-weight: 600;
          border-color: transparent;
          box-shadow: 0 12rpx 28rpx rgba(22, 41, 92, 0.24);
        }
      }
    }

    .wo {
      padding: 26rpx;
      margin-bottom: 20rpx;

      .wo__head { display: flex; align-items: center; justify-content: space-between; }
      .wo__id { font-size: 21rpx; color: #5f718c; letter-spacing: 1rpx; }
      .wo__name { font-size: 27rpx; font-weight: 600; color: #15243d; margin-top: 18rpx; }
      .wo__sub { font-size: 19rpx; color: #93a3b8; margin-top: 8rpx; }
      .wo__prog {
        height: 8rpx; border-radius: 8rpx; background: rgba(24, 48, 88, 0.08);
        margin-top: 22rpx; overflow: hidden;

        .wo__prog-fill { height: 100%; border-radius: 8rpx; background: linear-gradient(90deg, #2563eb, #0e9aa7); }
      }
      .wo__foot { display: flex; justify-content: space-between; margin-top: 12rpx; font-size: 18rpx; color: #93a3b8; }
    }

    /* 原 grid gap:22rpx 8rpx —— 容器负 margin + 子项 margin 等价替换 */
    .quick {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 24rpx 16rpx;
      margin: 0 -4rpx;
      /* 底部留白改由 PagedList 的 bottomSpace 统一处理，此处不再手动垫高 */

      .quick__item {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin: 11rpx 4rpx;

        .quick__ic {
          width: 80rpx; height: 80rpx; border-radius: 26rpx;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 12rpx 28rpx rgba(21, 36, 61, 0.14);

          .quick__img { width: 38rpx; height: 38rpx; }
        }

        /* 原 quick__item gap:14rpx —— 由标签上边距承担 */
        .quick__label { font-size: 20rpx; color: #5f718c; margin-top: 14rpx; }
      }

      .quick__ic--blue { background: linear-gradient(135deg, #2563eb, #60a5fa); }
      .quick__ic--amber { background: linear-gradient(135deg, #d97706, #f5b74b); }
      .quick__ic--green { background: linear-gradient(135deg, #0f9d76, #34d399); }
      .quick__ic--purple { background: linear-gradient(135deg, #7c3aed, #a78bfa); }
    }
  }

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

    .fab__icon { width: 40rpx; height: 40rpx; }
  }
}
</style>
