<template>
  <view class="page page--fixed">
    <view class="status-bar"></view>

    <view class="nav">
      <text class="nav__title">运行监控</text>
      <view class="nav__act">
        <image class="nav-icon" :src="icon('search', '#5f718c', false)" mode="aspectFit" />
        <image class="nav-icon" :src="icon('refresh', '#5f718c', false)" mode="aspectFit" />
      </view>
    </view>

    <scroll-view scroll-y class="scroll-y">
      <view class="body">
        <!-- 设备状态总览 -->
        <view class="ring-wrap card">
          <view class="big-ring" :style="{ background: deviceStats.ring }">
            <view class="big-ring__inner">
              <text class="num big-ring__num">{{ deviceStats.total }}</text>
              <text class="big-ring__label">设备总数</text>
            </view>
          </view>
          <view class="stats">
            <view class="stats__cell">
              <view class="stats__label"><view class="sq" style="background:#2563eb"></view>运行中</view>
              <text class="num stats__num">{{ deviceStats.running }}</text>
            </view>
            <view class="stats__cell">
              <view class="stats__label"><view class="sq" style="background:#0f9d76"></view>在线</view>
              <text class="num stats__num">{{ deviceStats.online }}</text>
            </view>
            <view class="stats__cell">
              <view class="stats__label"><view class="sq" style="background:#d97706"></view>告警</view>
              <text class="num stats__num">{{ deviceStats.alert }}</text>
            </view>
            <view class="stats__cell">
              <view class="stats__label"><view class="sq" style="background:#e11d48"></view>离线</view>
              <text class="num stats__num">{{ deviceStats.offline }}</text>
            </view>
          </view>
        </view>

        <!-- 实时吞吐 -->
        <view class="sec-h">
          <text class="sec-h__title">实时吞吐</text>
          <text class="sec-h__more">LIVE · 条/秒</text>
        </view>
        <view class="chart card">
          <view class="chart__head">
            <text>实时数据流</text>
            <text class="num chart__val">{{ throughput.current }}</text>
          </view>
          <TrendChart :points="throughput.points" color="#2563eb" :height="132" />
        </view>

        <!-- 实时告警 -->
        <view class="sec-h">
          <text class="sec-h__title">实时告警</text>
          <text class="sec-h__more">今日 5 条 ›</text>
        </view>
        <view class="alert card" v-for="a in alerts" :key="a.device">
          <view class="alert__bar" :style="{ background: alertColor(a.level) }"></view>
          <view class="alert__main">
            <text class="alert__title">{{ a.title }}</text>
            <text class="alert__detail">{{ a.detail }} · {{ a.time }}</text>
          </view>
          <text class="tag" :class="`tag--${alertTag(a.level)}`">{{ a.levelText }}</text>
        </view>

        <!-- 设备状态 -->
        <view class="sec-h">
          <text class="sec-h__title">设备状态</text>
          <text class="sec-h__more">共 {{ deviceStats.total }} 台 ›</text>
        </view>
        <view class="list card">
          <view class="list__item" v-for="d in devices" :key="d.code">
            <view class="list__ic">
              <image class="list__img" :src="icon('box', '#2563eb', false)" mode="aspectFit" />
            </view>
            <view class="list__main">
              <text class="list__title">{{ d.code }} {{ d.name }}</text>
              <text class="list__sub">{{ d.load }} · {{ d.extra }}</text>
            </view>
            <text class="tag" :class="`tag--${d.statusType === 'green' ? 'green' : 'amber'}`">{{ d.status }}</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <TabBar active="monitor" />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TabBar from '@/components/TabBar.vue'
import TrendChart from '@/components/TrendChart.vue'
import { icon } from '@/utils/icon'
import {
  deviceStats,
  throughput,
  alerts,
  devices,
} from '@/api/mock'

const alertColor = (level: string) =>
  level === 'serious' ? '#e11d48' : level === 'warn' ? '#d97706' : '#2563eb'
const alertTag = (level: string) =>
  level === 'serious' ? 'red' : level === 'warn' ? 'amber' : 'blue'
</script>

<style lang="scss" scoped>
.page {
  /* 逐层嵌套：.nav > .nav-icon；.ring-wrap > .big-ring/.stats；.alert/.list > 行内元素 */
  .nav {
    .nav__act {
      .nav-icon { width: 38rpx; height: 38rpx; }
    }
  }

  .body {
    padding: 0 30rpx 160rpx;

    .ring-wrap {
      display: flex;
      align-items: center;
      padding: 30rpx;
      margin-top: 8rpx;

      .big-ring {
        width: 168rpx; height: 168rpx; border-radius: 50%; flex-shrink: 0;
        display: flex; align-items: center; justify-content: center;

        .big-ring__inner {
          width: 132rpx; height: 132rpx; border-radius: 50%; background: #ffffff;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
        }

        .big-ring__num { font-size: 46rpx; font-weight: 700; color: #15243d; line-height: 1; }
        .big-ring__label { font-size: 17rpx; color: #5f718c; margin-top: 6rpx; }
      }

      /* 原 gap:30rpx —— 由右侧统计区左边距承担 */
      > .stats { margin-left: 30rpx; }

      .stats {
        flex: 1;
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin: -10rpx -6rpx; /* 原 gap:20rpx 12rpx —— 负 margin + 子项 margin */

        .stats__cell { margin: 10rpx 6rpx; }

        .stats__label {
          display: flex; align-items: center; font-size: 21rpx; color: #5f718c;

          /* 原 gap:10rpx —— 由色块右边距承担 */
          .sq { width: 14rpx; height: 14rpx; border-radius: 4rpx; margin-right: 10rpx; }
        }

        .stats__num { font-size: 34rpx; font-weight: 700; color: #15243d; display: block; margin-top: 4rpx; }
      }
    }

    .chart {
      padding: 26rpx;

      .chart__head {
        display: flex; justify-content: space-between; font-size: 21rpx; color: #5f718c; margin-bottom: 12rpx;
        .chart__val { color: #2563eb; font-weight: 600; }
      }
    }

    .alert {
      display: flex; align-items: flex-start;
      padding: 22rpx 24rpx; margin-bottom: 18rpx; position: relative; overflow: hidden;

      /* 原 gap:20rpx —— bar 为绝对定位不参与 flex 间距，间距由 tag 左边距承担 */
      .alert__bar { position: absolute; left: 0; top: 0; bottom: 0; width: 6rpx; }

      .alert__main {
        flex: 1;
        .alert__title { display: block; font-size: 23rpx; font-weight: 600; color: #15243d; }
        .alert__detail { display: block; margin-top: 8rpx; font-size: 19rpx; color: #5f718c; }
      }

      .tag { margin-left: 20rpx; }
    }

    .list {
      padding: 4rpx 0;

      .list__item {
        display: flex; align-items: center;
        padding: 22rpx 26rpx; border-bottom: 1rpx solid rgba(24, 48, 88, 0.06);

        &:last-child { border-bottom: none; }

        /* 原 gap:20rpx —— 由图标右、标签左边距承担 */
        .list__ic {
          width: 64rpx; height: 64rpx; border-radius: 20rpx; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
          background: rgba(37, 99, 235, 0.08);
          margin-right: 20rpx;

          .list__img { width: 32rpx; height: 32rpx; }
        }

        .list__main {
          flex: 1; min-width: 0;
          .list__title {
            display: block; font-size: 24rpx; font-weight: 600; color: #15243d;
            overflow: hidden; white-space: nowrap; text-overflow: ellipsis;
          }
          .list__sub { display: block; margin-top: 6rpx; font-size: 19rpx; color: #93a3b8; }
        }

        .tag { margin-left: 20rpx; }
      }
    }
  }
}
</style>
