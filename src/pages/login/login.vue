<template>
  <view class="login-page">
    <!-- 浅色毛玻璃背景 + 蓝金双光晕 -->
    <view class="login-bg">
      <view class="halo halo--blue"></view>
      <view class="halo halo--gold"></view>
    </view>

    <view class="content">
      <view class="logo">
        <image class="logo__icon" :src="icon('pulse', '#ffffff', false)" mode="aspectFit" />
      </view>
      <text class="title">智造脉搏</text>
      <text class="subtitle">SmartPulse · 智能制造运营中枢</text>

      <view class="form">
        <view class="field">
          <image class="field__icon" :src="icon('user', '#5f718c', false)" mode="aspectFit" />
          <input
            v-model="username"
            class="field__input"
            type="text"
            placeholder="请输入账号"
            placeholder-class="field__ph"
          />
        </view>
        <view class="field">
          <image class="field__icon" :src="icon('lock', '#5f718c', false)" mode="aspectFit" />
          <input
            v-model="password"
            class="field__input"
            :password="true"
            placeholder="请输入密码"
            placeholder-class="field__ph"
          />
        </view>

        <button class="login-btn" :loading="loading" @click="onLogin">登 录</button>
      </view>

      <text class="tip">演示模式 · 任意账号密码即可登录</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { icon } from '@/utils/icon'
import { api } from '@/api'

const username = ref('')
const password = ref('')
const loading = ref(false)

async function onLogin() {
  if (!username.value.trim()) {
    uni.showToast({ title: '请输入账号', icon: 'none' })
    return
  }
  if (!password.value.trim()) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }
  loading.value = true
  try {
    await api.login(username.value.trim(), password.value.trim())
    uni.showToast({ title: '登录成功', icon: 'success' })
    setTimeout(() => {
      uni.reLaunch({ url: '/pages/workbench/workbench' })
    }, 400)
  } catch {
    // api 内部已提示
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.login-page > .login-bg > .halo / .content > .form > .field */
.login-page {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background: linear-gradient(150deg, #f8fafc, #eef2f8 45%, #e4ebf5);

  .login-bg {
    position: absolute;
    inset: 0;

    .halo {
      position: absolute;
      border-radius: 50%;
      border: 1rpx solid;

      &--blue {
        width: 600rpx;
        height: 600rpx;
        top: -200rpx;
        right: -180rpx;
        border-color: rgba(37, 99, 235, 0.12);
        box-shadow: 0 0 0 68rpx rgba(37, 99, 235, 0.04), 0 0 0 148rpx rgba(37, 99, 235, 0.03);
      }

      &--gold {
        width: 440rpx;
        height: 440rpx;
        bottom: -180rpx;
        left: -140rpx;
        border-color: rgba(200, 164, 92, 0.18);
        box-shadow: 0 0 0 60rpx rgba(200, 164, 92, 0.05);
      }
    }
  }

  .content {
    position: relative;
    z-index: 2;
    padding: 180rpx 60rpx 0;

    .logo {
      width: 112rpx;
      height: 112rpx;
      border-radius: 34rpx;
      background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 24rpx 48rpx rgba(22, 41, 92, 0.28);

      .logo__icon {
        width: 60rpx;
        height: 60rpx;
      }
    }

    .title {
      display: block;
      margin-top: 48rpx;
      font-size: 52rpx;
      font-weight: 700;
      letter-spacing: 2rpx;
      color: #16295c;
    }

    .subtitle {
      display: block;
      margin-top: 14rpx;
      font-size: 24rpx;
      color: #5f718c;
      letter-spacing: 1rpx;
    }

    .form {
      margin-top: 76rpx;

      .field {
        height: 92rpx;
        margin-bottom: 28rpx;
        background: #ffffff;
        border: 1rpx solid rgba(24, 48, 88, 0.13);
        border-radius: 26rpx;
        display: flex;
        align-items: center;
        padding: 0 30rpx;
        box-shadow: 0 1rpx 3rpx rgba(21, 36, 61, 0.04), 0 8rpx 24rpx rgba(21, 36, 61, 0.05);

        .field__icon {
          width: 32rpx;
          height: 32rpx;
          margin-right: 22rpx;
        }

        .field__input {
          flex: 1;
          font-size: 28rpx;
          color: #15243d;
        }

        .field__ph {
          color: #b1becd;
        }
      }

      .login-btn {
        margin-top: 40rpx;
        height: 92rpx;
        line-height: 92rpx;
        border-radius: 26rpx;
        background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
        color: #ffffff;
        font-size: 30rpx;
        font-weight: 600;
        letter-spacing: 4rpx;
        box-shadow: 0 20rpx 44rpx rgba(22, 41, 92, 0.28);

        &::after {
          border: none;
        }
      }
    }

    .tip {
      display: block;
      margin-top: 60rpx;
      text-align: center;
      font-size: 22rpx;
      color: #93a3b8;
      letter-spacing: 1rpx;
    }
  }
}
</style>
