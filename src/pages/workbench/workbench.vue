<template>
  <view class="page">
    <view class="status-bar"></view>

    <!-- 顶部定位 + 通知 -->
    <view class="nav">
      <view class="nav__loc">
        <image class="pin" :src="icon('pin', '#2563eb', false)" mode="aspectFit" />
        <text>{{ overview.factory }}</text>
      </view>
      <view class="nav__act">
        <view class="bell-wrap">
          <image class="bell" :src="icon('bell', '#5f718c', false)" mode="aspectFit" />
          <view class="bell-dot"></view>
        </view>
      </view>
    </view>

    <scroll-view scroll-y class="scroll-y">
      <view class="body">
        <!-- 问候 -->
        <view class="greet">
          <text class="greet__hi">早上好，{{ overview.user }}</text>
          <text class="greet__sub">{{ overview.date }} · {{ overview.greeting }}</text>
        </view>

        <!-- 深色焦点卡：今日产量 -->
        <view class="hero">
          <text class="hero__tag">TODAY OUTPUT · 今日产量</text>
          <view class="hero__value">
            <text class="num hero__num">{{ formattedOutput }}</text>
            <text class="hero__unit">件</text>
          </view>
          <view class="hero__meta">
            <text class="hero__up">↑ 8.2%</text>
            <text class="hero__desc">较昨日 · 计划达成 92%</text>
          </view>
          <view class="hero__achieve"><view class="hero__achieve-fill"></view></view>
          <view class="pulse">
            <view class="pulse__ring"></view>
            <view class="pulse__center">
              <text class="num pulse__val">92%</text>
              <text class="pulse__label">达成率</text>
            </view>
          </view>
        </view>

        <!-- 核心指标 -->
        <view class="sec-h">
          <text class="sec-h__title">核心指标</text>
          <text class="sec-h__more">实时 ›</text>
        </view>
        <view class="kpis">
          <view class="kpi card" v-for="k in kpis" :key="k.key">
            <view class="kpi__top">
              <text class="kpi__label">{{ k.label }}</text>
              <view class="kpi__ic" :style="{ background: k.color }">
                <image class="kpi__ic-img" :src="icon(k.icon, '#ffffff', false)" mode="aspectFit" />
              </view>
            </view>
            <view class="kpi__value">
              <text class="num">{{ k.value }}</text><text class="kpi__unit">{{ k.unit }}</text>
            </view>
            <view class="kpi__foot">
              <text class="kpi__delta">{{ k.delta }}</text>
              <svg-spark :points="k.spark" :color="k.color"></svg-spark>
            </view>
          </view>
        </view>

        <!-- 快捷入口 -->
        <view class="sec-h">
          <text class="sec-h__title">快捷入口</text>
        </view>
        <view class="quick card">
          <view class="quick__item" v-for="q in quickEntries" :key="q.key" @click="onQuick(q.key)">
            <view class="quick__ic" :class="`quick__ic--${q.gradient}`">
              <image class="quick__img" :src="icon(q.icon, '#ffffff', false)" mode="aspectFit" />
            </view>
            <text class="quick__label">{{ q.label }}</text>
          </view>
        </view>

        <!-- 待我处理 -->
        <view class="sec-h">
          <text class="sec-h__title">待我处理</text>
          <text class="sec-h__more">{{ todos.length }} 条 ›</text>
        </view>
        <view class="list card">
          <view class="list__item" v-for="t in todos" :key="t.key">
            <view class="list__ic">
              <image class="list__img" :src="icon(t.icon, '#2563eb', false)" mode="aspectFit" />
            </view>
            <view class="list__main">
              <text class="list__title">{{ t.title }}</text>
              <text class="list__sub">{{ t.type }}</text>
            </view>
            <text class="tag" :class="`tag--${t.tagType}`">{{ t.tag }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <TabBar active="workbench" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import TabBar from '@/components/TabBar.vue'
import SvgSpark from '@/components/SvgSpark.vue'
import { icon } from '@/utils/icon'
import {
  overview as mockOverview,
  kpis as mockKpis,
  todos as mockTodos,
  quickEntries,
} from '@/api/mock'

const overview = ref(mockOverview)
const kpis = ref(mockKpis)
const todos = ref(mockTodos)
const formattedOutput = computed(() => overview.value.output.toLocaleString('zh-CN'))

function onQuick(key: string) {
  const map: Record<string, string> = {
    ai: '/pages/ai-chat/ai-chat',
    order: '/pages/business/business',
    device: '/pages/monitor/monitor',
    energy: '/pages/monitor/monitor',
  }
  if (map[key]) uni.reLaunch({ url: map[key] })
  else uni.showToast({ title: '演示模式：该入口暂未开放', icon: 'none' })
}
</script>

<style lang="scss" scoped>
.page {
  /* 逐层嵌套：.nav > .nav__loc/.nav__act；.body > .greet/.hero/.kpis/.quick/.list */
  .nav {
    .pin { width: 30rpx; height: 30rpx; }

    .nav__act {
      .bell-wrap { position: relative; }
      .bell { width: 38rpx; height: 38rpx; }
      .bell-dot {
        position: absolute;
        top: 0;
        right: 0;
        width: 12rpx;
        height: 12rpx;
        border-radius: 50%;
        background: #e11d48;
        box-shadow: 0 0 0 4rpx #f8fafd;
      }
    }
  }

  .body {
    padding: 0 30rpx 160rpx;

    .greet {
      margin: 8rpx 0 0;

      .greet__hi {
        display: block;
        font-size: 40rpx;
        font-weight: 700;
        color: #16295c;
      }

      .greet__sub {
        display: block;
        margin-top: 10rpx;
        font-size: 22rpx;
        color: #5f718c;
      }
    }

    /* 深色焦点卡 */
    .hero {
      position: relative;
      overflow: hidden;
      margin-top: 28rpx;
      padding: 34rpx;
      border-radius: 32rpx;
      background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
      box-shadow: 0 32rpx 72rpx rgba(22, 41, 92, 0.28);

      &::after {
        content: '';
        position: absolute;
        width: 360rpx;
        height: 360rpx;
        right: -120rpx;
        top: -140rpx;
        border-radius: 50%;
        border: 1rpx solid rgba(232, 207, 154, 0.28);
        box-shadow: 0 0 0 44rpx rgba(232, 207, 154, 0.06), 0 0 0 92rpx rgba(232, 207, 154, 0.04);
      }

      .hero__tag {
        font-size: 20rpx;
        color: #e8cf9a;
        letter-spacing: 2rpx;
        font-weight: 600;
      }

      .hero__value {
        display: flex;
        align-items: baseline;
        margin-top: 12rpx;

        .hero__num {
          font-size: 72rpx;
          font-weight: 800;
          color: #ffffff;
          line-height: 1;
        }

        .hero__unit {
          font-size: 26rpx;
          color: rgba(255, 255, 255, 0.7);
          margin-left: 10rpx;
        }
      }

      .hero__meta {
        display: flex;
        align-items: center;
        margin-top: 24rpx;
        position: relative;
        z-index: 2;

        .hero__up {
          font-size: 20rpx;
          font-weight: 600;
          color: #1a2a16;
          background: #e8cf9a;
          padding: 6rpx 18rpx;
          border-radius: 40rpx;
        }

        /* 原 gap:16rpx —— 由描述文字左边距承担 */
        .hero__desc {
          font-size: 20rpx;
          color: rgba(255, 255, 255, 0.72);
          margin-left: 16rpx;
        }
      }

      .hero__achieve {
        margin-top: 22rpx;
        height: 8rpx;
        border-radius: 8rpx;
        background: rgba(255, 255, 255, 0.16);
        overflow: hidden;
        position: relative;
        z-index: 2;

        .hero__achieve-fill {
          width: 92%;
          height: 100%;
          border-radius: 8rpx;
          background: linear-gradient(90deg, #e8cf9a, #ffffff);
        }
      }

      .pulse {
        position: absolute;
        right: 40rpx;
        top: 52rpx;
        width: 152rpx;
        height: 152rpx;
        z-index: 2;

        .pulse__ring {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: conic-gradient(from 200deg, #e8cf9a 0 76%, rgba(255, 255, 255, 0.14) 76% 100%);
          -webkit-mask: radial-gradient(farthest-side, transparent calc(100% - 12rpx), #000 calc(100% - 10rpx));
          mask: radial-gradient(farthest-side, transparent calc(100% - 12rpx), #000 calc(100% - 10rpx));
        }

        .pulse__center {
          position: absolute;
          inset: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;

          .pulse__val {
            font-size: 38rpx;
            color: #ffffff;
            font-weight: 700;
          }

          .pulse__label {
            font-size: 16rpx;
            color: rgba(255, 255, 255, 0.7);
            margin-top: 2rpx;
          }
        }
      }
    }

    /* KPI 矩阵 —— 原 grid gap:20rpx，用容器负 margin + 子项 margin 等价替换 */
    .kpis {
      display: grid;
      grid-template-columns: 1fr 1fr;
      margin: -10rpx;

      .kpi {
        margin: 10rpx;
        padding: 24rpx 26rpx;

        .kpi__top {
          display: flex;
          align-items: center;
          justify-content: space-between;

          .kpi__label {
            font-size: 22rpx;
            color: #5f718c;
          }

          .kpi__ic {
            width: 50rpx;
            height: 50rpx;
            border-radius: 16rpx;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8rpx 20rpx rgba(21, 36, 61, 0.14);

            .kpi__ic-img { width: 28rpx; height: 28rpx; }
          }
        }

        .kpi__value {
          display: flex;
          align-items: baseline;
          margin-top: 14rpx;

          .num {
            font-size: 44rpx;
            font-weight: 700;
            color: #15243d;
          }

          .kpi__unit {
            font-size: 20rpx;
            color: #5f718c;
            margin-left: 4rpx;
          }
        }

        .kpi__foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 8rpx;

          .kpi__delta {
            font-size: 19rpx;
            font-weight: 600;
            color: #0f9d76;
          }
        }
      }
    }

    /* 快捷入口 —— 原 grid gap:22rpx 8rpx，用容器负 margin + 子项 margin 等价替换 */
    .quick {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      padding: 28rpx 16rpx;
      margin: 0 -4rpx;

      .quick__item {
        display: flex;
        flex-direction: column;
        align-items: center;
        margin: 11rpx 4rpx;

        .quick__ic {
          width: 80rpx;
          height: 80rpx;
          border-radius: 26rpx;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 12rpx 28rpx rgba(21, 36, 61, 0.14);

          .quick__img { width: 38rpx; height: 38rpx; }
        }

        /* 原 gap:14rpx —— 由标签上边距承担 */
        .quick__label {
          font-size: 20rpx;
          color: #5f718c;
          margin-top: 14rpx;
        }
      }

      .quick__ic--grad-dark { background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7); }
      .quick__ic--blue { background: linear-gradient(135deg, #2563eb, #60a5fa); }
      .quick__ic--cyan { background: linear-gradient(135deg, #0e9aa7, #22d3ee); }
      .quick__ic--amber { background: linear-gradient(135deg, #d97706, #f5b74b); }
      .quick__ic--green { background: linear-gradient(135deg, #0f9d76, #34d399); }
      .quick__ic--purple { background: linear-gradient(135deg, #7c3aed, #a78bfa); }
      .quick__ic--pink { background: linear-gradient(135deg, #db2777, #f472b6); }
      .quick__ic--slate { background: linear-gradient(135deg, #475569, #94a3b8); }
    }

    /* 待办列表 */
    .list {
      padding: 4rpx 0;

      .list__item {
        display: flex;
        align-items: center;
        padding: 22rpx 26rpx;
        border-bottom: 1rpx solid rgba(24, 48, 88, 0.06);

        &:last-child { border-bottom: none; }

        /* 原 gap:20rpx —— 由图标右边距承担 */
        .list__ic {
          width: 64rpx;
          height: 64rpx;
          border-radius: 20rpx;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(37, 99, 235, 0.08);
          margin-right: 20rpx;

          .list__img { width: 32rpx; height: 32rpx; }
        }

        .list__main {
          flex: 1;
          min-width: 0;

          .list__title {
            display: block;
            font-size: 24rpx;
            font-weight: 600;
            color: #15243d;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
          }

          .list__sub {
            display: block;
            margin-top: 6rpx;
            font-size: 19rpx;
            color: #93a3b8;
          }
        }
      }
    }
  }
}
</style>
