<template>
  <view class="page page--fixed">
    <view class="status-bar"></view>

    <view class="nav">
      <text class="nav__title">我的</text>
      <view class="nav__act">
        <image class="nav-icon" :src="icon('setting', '#5f718c', false)" mode="aspectFit" />
      </view>
    </view>

    <scroll-view scroll-y class="scroll-y">
      <view class="body">
        <!-- 用户卡（深色焦点） -->
        <view class="profile">
          <view class="avatar">{{ profile.avatar }}</view>
          <view class="profile__info">
            <text class="profile__name">{{ profile.name }}</text>
            <text class="profile__role">{{ profile.role }}</text>
          </view>
          <text class="profile__badge">{{ profile.badge }}</text>
        </view>

        <!-- 个人统计 -->
        <view class="pstats card">
          <view class="pstats__cell" v-for="s in profile.stats" :key="s.label">
            <text class="num pstats__val">{{ s.value }}</text>
            <text class="pstats__label">{{ s.label }}</text>
          </view>
        </view>

        <!-- 常用功能 -->
        <view class="sec-h">
          <text class="sec-h__title">常用功能</text>
        </view>
        <view class="menu card">
          <view class="menu__item" v-for="m in commonMenus" :key="m.key" @click="onMenu(m)">
            <view class="menu__ic">
              <image class="menu__img" :src="icon(m.icon, '#2563eb', false)" mode="aspectFit" />
            </view>
            <text class="menu__label">{{ m.label }}</text>
            <text class="menu__arrow">›</text>
          </view>
        </view>

        <!-- 设置 -->
        <view class="sec-h">
          <text class="sec-h__title">设置</text>
        </view>
        <view class="menu card">
          <view class="menu__item" v-for="m in settingMenus" :key="m.key" @click="onMenu(m)">
            <view class="menu__ic">
              <image class="menu__img" :src="icon(m.icon, '#2563eb', false)" mode="aspectFit" />
            </view>
            <text class="menu__label" :class="{ 'menu__label--danger': m.danger }">{{ m.label }}</text>
            <text class="menu__arrow">›</text>
          </view>
        </view>
      </view>
    </scroll-view>

    <TabBar active="mine" />
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import TabBar from '@/components/TabBar.vue'
import { icon } from '@/utils/icon'
import { useUserStore } from '@/store/user'
import { profile as mockProfile } from '@/api/mock'

const profile = ref(mockProfile)
const userStore = useUserStore()

const commonMenus = [
  { key: 'ai', label: 'AI 助手', icon: 'robot' },
  { key: 'bell', label: '消息通知', icon: 'bell' },
  { key: 'plan', label: '我的排班', icon: 'calendar' },
  { key: 'upload', label: '文件上传演示', icon: 'cloud' },
]

const settingMenus = [
  { key: 'account', label: '账号与安全', icon: 'user', danger: false },
  { key: 'help', label: '帮助与反馈', icon: 'help', danger: false },
  { key: 'logout', label: '退出登录', icon: 'logout', danger: true },
]

function onMenu(m: { key: string; label: string; danger?: boolean }) {
  if (m.key === 'ai') {
    uni.reLaunch({ url: '/pages/ai-chat/ai-chat' })
    return
  }
  if (m.key === 'upload') {
    uni.navigateTo({ url: '/pages/upload/upload' })
    return
  }
  if (m.key === 'logout') {
    uni.showModal({
      title: '提示',
      content: '确认退出登录？',
      success: (res) => {
        if (res.confirm) userStore.logout()
      },
    })
    return
  }
  uni.showToast({ title: `演示模式：${m.label}暂未开放`, icon: 'none' })
}
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.page > .nav/.body；.profile/.pstats/.menu > 行内元素 */
.page {
  .nav {
    .nav__act {
      .nav-icon { width: 38rpx; height: 38rpx; }
    }
  }

  .body {
    padding: 0 30rpx 160rpx;

    .profile {
      display: flex;
      align-items: center;
      padding: 32rpx;
      margin-top: 6rpx;
      border-radius: 32rpx;
      background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
      box-shadow: 0 28rpx 60rpx rgba(22, 41, 92, 0.26);
      position: relative;
      overflow: hidden;

      /* 原 gap:24rpx —— 由头像右、徽章左边距承担 */
      .avatar {
        width: 104rpx; height: 104rpx; border-radius: 50%;
        background: linear-gradient(135deg, #e8cf9a, #c8a45c);
        display: flex; align-items: center; justify-content: center;
        font-size: 44rpx; font-weight: 700; color: #ffffff;
        border: 4rpx solid rgba(255, 255, 255, 0.5);
        flex-shrink: 0; z-index: 2; margin-right: 24rpx;
      }

      .profile__info {
        flex: 1; z-index: 2;
        .profile__name { display: block; font-size: 34rpx; font-weight: 600; color: #ffffff; }
        .profile__role { display: block; margin-top: 8rpx; font-size: 20rpx; color: rgba(255, 255, 255, 0.72); }
      }

      .profile__badge {
        font-size: 19rpx; color: #ffffff;
        border: 1rpx solid rgba(232, 207, 154, 0.5);
        padding: 8rpx 20rpx; border-radius: 40rpx;
        background: rgba(232, 207, 154, 0.14); z-index: 2; margin-left: 24rpx;
      }

      &::after {
        content: '';
        position: absolute;
        width: 300rpx; height: 300rpx;
        right: -100rpx; top: -120rpx; border-radius: 50%;
        border: 1rpx solid rgba(232, 207, 154, 0.22);
      }
    }

    .pstats {
      display: flex;
      padding: 26rpx 0;
      margin-top: 22rpx;

      .pstats__cell {
        flex: 1; text-align: center;
        border-right: 1rpx solid rgba(24, 48, 88, 0.07);

        &:last-child { border-right: none; }

        .pstats__val { display: block; font-size: 38rpx; font-weight: 700; color: #2563eb; }
        .pstats__label { display: block; margin-top: 6rpx; font-size: 20rpx; color: #5f718c; }
      }
    }

    .menu {
      padding: 4rpx 0;

      .menu__item {
        display: flex; align-items: center;
        padding: 24rpx 26rpx;
        border-bottom: 1rpx solid rgba(24, 48, 88, 0.06);

        &:last-child { border-bottom: none; }

        /* 原 gap:22rpx —— 由图标右、箭头左边距承担 */
        .menu__ic {
          width: 56rpx; height: 56rpx; border-radius: 18rpx;
          display: flex; align-items: center; justify-content: center;
          background: rgba(37, 99, 235, 0.07);
          margin-right: 22rpx;

          .menu__img { width: 30rpx; height: 30rpx; }
        }

        .menu__label { font-size: 24rpx; color: #15243d; flex: 1; }
        .menu__label--danger { color: #e11d48; }
        .menu__arrow { font-size: 30rpx; color: #b1becd; margin-left: 22rpx; }
      }
    }
  }
}
</style>
