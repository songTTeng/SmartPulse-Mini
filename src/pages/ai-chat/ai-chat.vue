<template>
  <view class="page page--fixed">
    <view class="status-bar"></view>

    <!-- 会话头 -->
    <view class="chat-head">
      <view class="back" @click="onBack">
        <image class="back__icon" :src="icon('back', '#5f718c', false)" mode="aspectFit" />
      </view>
      <view class="chat-head__title">
        <text class="chat-head__name">制造运营 AI 助手</text>
        <text class="chat-head__status"><view class="online"></view>在线 · 数据查询 / 联网</text>
      </view>
      <view class="chat-head__space"></view>
    </view>

    <!-- 对话区 -->
    <scroll-view scroll-y class="msg-scroll" :scroll-top="scrollTop">
      <view class="msg-body">
        <view class="bubble bubble--ai">{{ chatSeed.greeting }}</view>

        <view
          v-for="(m, i) in messages"
          :key="i"
          class="bubble"
          :class="m.role === 'user' ? 'bubble--me' : 'bubble--ai'"
        >{{ m.content }}</view>

        <view v-if="thinking" class="bubble bubble--ai bubble--typing">
          <text>正在思考</text><text class="dots">···</text>
        </view>

        <!-- 快捷提问 -->
        <view v-if="messages.length === 0" class="chips">
          <text class="chip" v-for="q in chatSeed.quickQuestions" :key="q" @click="ask(q)">{{ q }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 输入区 -->
    <view class="chat-input">
      <input
        v-model="input"
        class="chat-input__field"
        placeholder="输入你的问题…"
        placeholder-class="chat-input__ph"
        confirm-type="send"
        @confirm="onSend"
      />
      <view class="chat-input__send" @click="onSend">
        <image class="chat-input__send-icon" :src="icon('send', '#ffffff', false)" mode="aspectFit" />
      </view>
    </view>

    <TabBar active="ai" />
  </view>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import TabBar from '@/components/TabBar.vue'
import { icon } from '@/utils/icon'
import { api } from '@/api'
import { chatSeed } from '@/api/mock'

interface Message {
  role: 'user' | 'ai'
  content: string
}

const messages = ref<Message[]>([])
const input = ref('')
const thinking = ref(false)
const scrollTop = ref(0)

async function ask(question: string) {
  if (!question.trim()) return
  messages.value.push({ role: 'user', content: question })
  input.value = ''
  thinking.value = true
  await scrollToBottom()
  try {
    const res = await api.aiChat(question)
    messages.value.push({ role: 'ai', content: res.answer })
  } catch {
    messages.value.push({ role: 'ai', content: '抱歉，服务暂时不可用，请稍后重试。' })
  } finally {
    thinking.value = false
    await scrollToBottom()
  }
}

function onSend() {
  ask(input.value)
}

function onBack() {
  uni.reLaunch({ url: '/pages/workbench/workbench' })
}

async function scrollToBottom() {
  await nextTick()
  scrollTop.value = scrollTop.value + 10000
}
</script>

<style lang="scss" scoped>
/* 逐层嵌套：.page > .chat-head/.msg-scroll/.chat-input；.msg-scroll > .msg-body > .bubble/.chips */
.page {
  background: #f2f5fa;

  .chat-head {
    flex-shrink: 0;
    height: 96rpx;
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    background: #ffffff;
    border-bottom: 1rpx solid rgba(24, 48, 88, 0.07);

    .back {
      width: 60rpx; height: 60rpx; display: flex; align-items: center;
      .back__icon { width: 36rpx; height: 36rpx; }
    }

    .chat-head__title {
      flex: 1; text-align: center;
      .chat-head__name { display: block; font-size: 28rpx; font-weight: 600; color: #16295c; }
      .chat-head__status {
        display: flex; align-items: center; justify-content: center;
        margin-top: 6rpx; font-size: 18rpx; color: #0f9d76;

        /* 原 gap:8rpx —— 由圆点右边距承担 */
        .online { width: 12rpx; height: 12rpx; border-radius: 50%; background: #0f9d76; margin-right: 8rpx; }
      }
    }

    .chat-head__space { width: 60rpx; height: 60rpx; }
  }

  .msg-scroll {
    flex: 1; height: 0;

    .msg-body {
      padding: 30rpx 24rpx 40rpx;

      .bubble {
        max-width: 86%;
        padding: 22rpx 26rpx;
        border-radius: 30rpx;
        font-size: 25rpx;
        line-height: 1.7;
        margin-bottom: 26rpx;

        &.bubble--ai {
          background: #ffffff;
          border: 1rpx solid rgba(24, 48, 88, 0.08);
          border-top-left-radius: 8rpx;
          color: #15243d;
          box-shadow: 0 1rpx 3rpx rgba(21, 36, 61, 0.04), 0 8rpx 24rpx rgba(21, 36, 61, 0.05);
        }

        &.bubble--me {
          background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
          color: #ffffff;
          border-top-right-radius: 8rpx;
          margin-left: auto;
          box-shadow: 0 12rpx 28rpx rgba(22, 41, 92, 0.2);
        }

        /* 原 gap:8rpx —— 由后一个文本左边距承担 */
        &.bubble--typing {
          display: flex; align-items: center;
          text + text { margin-left: 8rpx; }
          .dots { letter-spacing: 4rpx; }
        }
      }

      .chips {
        display: flex;
        flex-wrap: wrap;
        margin: 8rpx -7rpx 0; /* 负 margin 抵消 chip 外边距，替代原 gap:14rpx */

        .chip {
          font-size: 21rpx;
          color: #2563eb;
          border: 1rpx solid rgba(37, 99, 235, 0.2);
          padding: 12rpx 20rpx;
          border-radius: 40rpx;
          background: rgba(37, 99, 235, 0.05);
          margin: 0 7rpx 14rpx; /* 横向 14rpx、纵向 14rpx 间距 */
        }
      }
    }
  }

  .chat-input {
    flex-shrink: 0;
    height: 116rpx;
    padding: 0 24rpx env(safe-area-inset-bottom);
    display: flex;
    align-items: center;
    background: rgba(255, 255, 255, 0.96);
    border-top: 1rpx solid rgba(24, 48, 88, 0.07);

    /* 原 gap:18rpx —— 由发送按钮左边距承担 */
    .chat-input__field {
      flex: 1;
      height: 72rpx;
      border-radius: 40rpx;
      background: #f2f5fa;
      border: 1rpx solid rgba(24, 48, 88, 0.08);
      padding: 0 26rpx;
      font-size: 25rpx;
      color: #15243d;
    }

    .chat-input__ph { color: #b1becd; }

    .chat-input__send {
      width: 72rpx;
      height: 72rpx;
      border-radius: 50%;
      background: linear-gradient(135deg, #14285a, #1e40af 55%, #2b5bd7);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 10rpx 24rpx rgba(22, 41, 92, 0.26);
      flex-shrink: 0;
      margin-left: 18rpx;

      .chat-input__send-icon { width: 32rpx; height: 32rpx; }
    }
  }
}
</style>
