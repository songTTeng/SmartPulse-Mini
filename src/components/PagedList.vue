<template>
  <view class="paged-list" :style="rootStyle">
    <!-- header 放在滚动区外：筛选栏等需要固定、不随列表滚动 -->
    <slot name="header" />

    <scroll-view
      class="paged-list__scroll"
      scroll-y
      :lower-threshold="80"
      :refresher-enabled="refresher"
      :refresher-triggered="refresherTriggered"
      :scroll-top="scrollTop"
      @scrolltolower="onReachLower"
      @refresherrefresh="onRefresh"
    >
      <!-- 首屏状态：加载中 / 失败 / 空，三种互斥 -->
      <view v-if="!loaded && loading" class="paged-list__state">加载中…</view>
      <view v-else-if="!loaded && error" class="paged-list__state paged-list__retry" @click="reload">
        {{ error }}，点击重试
      </view>
      <slot v-else-if="isEmpty" name="empty">
        <view class="paged-list__empty">
          <image v-if="emptyIcon" class="paged-list__empty-icon" :src="emptyIcon" mode="aspectFit" />
          <text class="paged-list__empty-text">{{ emptyText }}</text>
        </view>
      </slot>

      <block v-for="(item, index) in list" :key="item[keyField]">
        <slot name="item" :item="item" :index="index" />
      </block>

      <!-- 底部状态：加载更多 / 失败重试 / 没有更多，只在已有数据时显示 -->
      <view v-if="loaded && list.length > 0" class="paged-list__state">
        <text v-if="loading">加载中…</text>
        <text v-else-if="loadMoreError" class="paged-list__retry" @click="load(false)">加载失败，点击重试</text>
        <text v-else-if="!hasMore" class="paged-list__end">— 没有更多了 —</text>
      </view>

      <slot name="footer" />

      <!--
        底部占位：把内容顶到悬浮 TabBar 之上。
        放在滚动区内部末尾（而非根节点外），这样它既是可滚动内容的一部分，
        又能在滚到底时把最后一条 item / 「没有更多了」完整推到 TabBar 上沿之上。
        默认高度 = TabBar 高度 + 全面屏安全区；不带 TabBar 的页面传 bottom-space="0" 关闭。
      -->
      <view class="paged-list__bottom" :style="{ height: bottomSpace }" />
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, onMounted } from 'vue'

/**
 * 通用分页列表：只负责取数、分页与状态，列表项长什么样由调用方用 item 插槽决定。
 * 高度不写死——根节点 flex:1 占满父容器，滚动区 min-height:0 才能被压缩、真正滚起来。
 */
interface PageParams { page: number; pageSize: number }
interface PageResult<T = any> { list: T[]; total: number }

const props = withDefaults(defineProps<{
  loader: (params: PageParams) => Promise<PageResult>
  pageSize?: number
  /** 可选上限：列表嵌在局部区域时传，如 '700rpx'；不传则占满父容器 */
  maxHeight?: string
  /** 可选下限：数据很少时保证最小可视高度，避免列表塌成一团 */
  minHeight?: string
  immediate?: boolean
  refresher?: boolean
  emptyText?: string
  emptyIcon?: string
  keyField?: string
  /** 滚动区末尾留白高度：默认取 TabBar 全局高度（含安全区），避免最后一条被悬浮 TabBar 盖住；无 TabBar 传 '0' */
  bottomSpace?: string
}>(), {
  pageSize: 20,
  immediate: true,
  refresher: false,
  emptyText: '暂无数据',
  keyField: 'id',
  bottomSpace: 'var(--tabbar-total)',
})

const emit = defineEmits<{
  (e: 'loaded', payload: { list: any[]; total: number }): void
  (e: 'error', err: unknown): void
}>()

const list = ref<any[]>([])
const page = ref(0)
const total = ref(0)
const loading = ref(false)
/** 是否完成过首次加载：区分"首屏加载中"与"加载更多中" */
const loaded = ref(false)
const error = ref('')
const loadMoreError = ref(false)
const refresherTriggered = ref(false)
const scrollTop = ref(0)

// 在途请求递增序号：切筛选 reset 后，旧的晚到响应必须丢弃，否则会盖掉新结果
let requestSeq = 0

const hasMore = computed(() => list.value.length < total.value)
const isEmpty = computed(() => loaded.value && list.value.length === 0)
const rootStyle = computed(() => {
  const style: Record<string, string> = {}
  if (props.maxHeight) style['max-height'] = props.maxHeight
  if (props.minHeight) style['min-height'] = props.minHeight
  return style
})

async function load(reset: boolean) {
  if (loading.value) return
  if (!reset && (!loaded.value || !hasMore.value)) return

  const target = reset ? 1 : page.value + 1
  const seq = ++requestSeq
  loading.value = true
  error.value = ''
  loadMoreError.value = false
  try {
    const res = await props.loader({ page: target, pageSize: props.pageSize })
    // 序号已变说明期间发生过 reset，这次响应过期，直接丢弃
    if (seq !== requestSeq) return
    list.value = reset ? res.list : list.value.concat(res.list)
    total.value = res.total
    page.value = target
    loaded.value = true
    emit('loaded', { list: list.value, total: total.value })
  } catch (e) {
    if (seq !== requestSeq) return
    if (reset) error.value = e instanceof Error ? e.message : '加载失败'
    else loadMoreError.value = true
    emit('error', e)
  } finally {
    // 只复位当前请求的 loading，避免把后来发起的请求状态冲掉
    if (seq === requestSeq) loading.value = false
  }
}

/** 重置到第一页：筛选条件变化后调用 */
function reset() {
  requestSeq++          // 让在途请求失效
  loading.value = false
  list.value = []
  page.value = 0
  total.value = 0
  loaded.value = false
  error.value = ''
  loadMoreError.value = false
  return load(true)
}

function reload() {
  return reset()
}

function scrollToTop() {
  // uni-app 的 scroll-top 设为同一值不会触发，先置 -1 再回 0
  scrollTop.value = -1
  nextTick(() => { scrollTop.value = 0 })
}

function onReachLower() {
  load(false)
}

async function onRefresh() {
  refresherTriggered.value = true
  await reset()
  refresherTriggered.value = false
}

defineExpose({ reset, reload, scrollToTop })

onMounted(() => {
  if (props.immediate) load(true)
})
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.paged-list > .paged-list__scroll > .paged-list__state / .paged-list__empty */
/* flex:1 占满父容器剩余空间；min-height:0 是关键——flex 子项默认 min-height:auto，
   会被内容撑开，导致 scroll-view 拿不到确定高度而"有数据却滑不动"。 */
.paged-list {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;

  .paged-list__scroll {
    flex: 1;
    min-height: 0;

    .paged-list__state {
      padding: 30rpx 0;
      text-align: center;
      font-size: 22rpx;
      color: #93a3b8;

      /* 重试样式既可能挂在 state 自身，也可能挂在内部 text 上 */
      &.paged-list__retry,
      .paged-list__retry { color: #2563eb; }
      .paged-list__end { color: #b1becd; }
    }

    .paged-list__empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 100rpx 0;

      .paged-list__empty-icon { width: 160rpx; height: 160rpx; opacity: 0.6; }
      .paged-list__empty-text { margin-top: 20rpx; font-size: 24rpx; color: #93a3b8; }
    }

    /* 底部占位本身不可见，只占据滚动内容高度；高度由 bottomSpace 内联样式提供 */
    .paged-list__bottom { flex-shrink: 0; }
  }
}
</style>
