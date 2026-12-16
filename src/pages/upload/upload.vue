<template>
  <view class="page page--fixed">
    <view class="status-bar"></view>
    <view class="nav">
      <text class="nav__title">文件上传</text>
      <view class="nav__act">
        <image class="nav-icon" :src="icon('cloud', '#5f718c', false)" mode="aspectFit" />
      </view>
    </view>

    <scroll-view scroll-y class="scroll-y">
      <view class="body">
        <view class="intro card">
          <text class="intro__title">通用上传组件演示</text>
          <text class="intro__desc">纯前端模式：类型/大小校验、单/多张、预览、编辑、删除，进度为模拟。后端就绪后注入真实 uploader 即可替换。</text>
        </view>

        <!-- 单张图片 -->
        <view class="sec-h"><text class="sec-h__title">单张图片</text></view>
        <view class="card block">
          <FileUploader v-model="single" :max-count="1" :multiple="false" mode="image" tip="点击上传一张图片" />
        </view>

        <!-- 多张图片 -->
        <view class="sec-h"><text class="sec-h__title">多张图片（最多 6 张 / 单张 5MB）</text></view>
        <view class="card block">
          <FileUploader v-model="multi" :max-count="6" :multiple="true" mode="image" :max-size="5" :columns="3" tip="支持多选、预览、旋转、删除" />
        </view>

        <!-- 文档 -->
        <view class="sec-h"><text class="sec-h__title">文档（pdf / doc / xls / txt / csv）</text></view>
        <view class="card block">
          <FileUploader v-model="docs" mode="file" :max-count="9" :max-size="20" tip="小程序端文档需从聊天选择" />
        </view>

        <!-- 手动上传示例 -->
        <view class="sec-h"><text class="sec-h__title">手动上传（关闭自动上传）</text></view>
        <view class="card block">
          <FileUploader v-model="manual" :auto-upload="false" :max-count="4" mode="image" tip="选择后点底部按钮统一上传" />
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import FileUploader from '@/components/FileUploader.vue'
import { icon } from '@/utils/icon'
import type { UploadFile } from '@/utils/file'

const single = ref<UploadFile[]>([])
const multi = ref<UploadFile[]>([])
const docs = ref<UploadFile[]>([])
const manual = ref<UploadFile[]>([])
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.page > .nav/.scroll-y；.body > .intro/.block */
.page {
  .nav {
    .nav__act {
      .nav-icon { width: 38rpx; height: 38rpx; }
    }
  }

  .scroll-y {
    .body {
      padding: 0 30rpx 160rpx;

      .intro {
        padding: 26rpx; margin-top: 20rpx; display: flex; flex-direction: column;

        .intro__title { font-size: 26rpx; font-weight: 700; color: #15243d; }
        /* 原 gap:12rpx —— 由描述文字上边距承担 */
        .intro__desc { font-size: 21rpx; color: #93a3b8; line-height: 1.6; margin-top: 12rpx; }
      }

      .block { padding: 24rpx; margin-bottom: 8rpx; }
    }
  }
}
</style>
