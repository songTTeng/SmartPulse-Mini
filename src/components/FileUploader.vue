<template>
  <view class="uploader">
    <!-- 提示文案 -->
    <view v-if="tip" class="uploader__tip">{{ tip }}</view>

    <!-- ===== 布局一：单图大卡（图片纯净 + 下方操作条） ===== -->
    <block v-if="resolvedLayout === 'single'">
      <view v-for="file in list" :key="file.uid" class="single">
        <view class="single__thumb" @click="onPreview(file)">
          <image v-if="isImage(file)" class="single__img" :src="file.path" :style="{ transform: `rotate(${file.rotation || 0}deg)` }" mode="aspectFill" />
          <view v-else class="single__img single__img--doc"><image class="single__docic" :src="icon('doc', '#5f718c')" mode="aspectFit" /></view>
          <!-- 迷你状态点 -->
          <view v-if="file.status === 'success'" class="dot dot--ok"><image class="dot-ic" :src="icon('check', '#ffffff')" mode="aspectFit" /></view>
          <view v-if="file.status === 'error'" class="dot dot--err">!</view>
          <!-- 上传中：环形进度（conic-gradient，多端一致） -->
          <view v-if="file.status === 'uploading'" class="veil">
            <view class="ring" :style="ringStyle(file)"><view class="ring__in"><text class="ring__tx">{{ file.progress }}%</text></view></view>
            <text class="veil__lb">上传中</text>
          </view>
        </view>
        <!-- 图文分离：操作条在图片下方，浅底 + 线性图标 + 文字 -->
        <view v-if="!disabled" class="opbar">
          <view class="op" @click="onPreview(file)"><image class="op__ic op__ic--hi" :src="icon('eye', '#2563eb')" mode="aspectFit" /><text class="op__tx">预览</text></view>
          <view v-if="editable && isImage(file) && file.status !== 'uploading'" class="op" @click="onEdit(file)"><image class="op__ic" :src="icon('rotate', '#5f718c')" mode="aspectFit" /><text class="op__tx">旋转</text></view>
          <view v-if="editable && file.status !== 'uploading'" class="op" @click="onEdit(file)"><image class="op__ic" :src="icon('edit', '#5f718c')" mode="aspectFit" /><text class="op__tx">重命名</text></view>
          <view v-if="deletable" class="op op--del" @click="onRemove(file)"><image class="op__ic" :src="icon('trash', '#e11d48')" mode="aspectFit" /><text class="op__tx op__tx--del">删除</text></view>
        </view>
        <!-- 文件名 + 大小 + 状态 -->
        <view class="meta">
          <view class="meta__info"><text class="meta__name">{{ file.name }}</text><text class="meta__size">{{ formatSize(file.size) }}<text v-if="isLarge(file)" class="meta__chunk"> · 分片</text></text></view>
          <view v-if="file.status === 'success'" class="state state--ok"><i class="state__dot" />已上传</view>
          <view v-if="file.status === 'error'" class="state state--err" @click="onRetry(file)">失败 · 重试</view>
        </view>
      </view>
      <!-- 添加卡（单图未上传时） -->
      <view v-if="canAdd" class="addcard addcard--single" @click="onChoose">
        <view class="addcard__plus"><image :src="icon('plus', '#ffffff')" mode="aspectFit" /></view>
        <text class="addcard__t">点击上传图片</text>
        <text class="addcard__s">支持 JPG / PNG · 单张 ≤ {{ maxSize }}MB</text>
      </view>
    </block>

    <!-- ===== 布局二：多图宫格（纯净宫格 + 选中浮出操作条） ===== -->
    <block v-else-if="resolvedLayout === 'grid'">
      <view class="grid" :style="{ gridTemplateColumns: `repeat(${columns}, 1fr)` }">
        <view
          v-for="file in list" :key="file.uid"
          class="cell"
          :class="{ 'cell--on': selectedUid === file.uid }"
          @click="onSelect(file)"
        >
          <image v-if="isImage(file)" class="cell__img" :src="file.path" :style="{ transform: `rotate(${file.rotation || 0}deg)` }" mode="aspectFill" />
          <view v-else class="cell__img cell__img--doc"><image class="cell__docic" :src="icon('doc', '#5f718c')" mode="aspectFit" /></view>
          <view v-if="file.status === 'success'" class="dot dot--ok"><image class="dot-ic" :src="icon('check', '#ffffff')" mode="aspectFit" /></view>
          <view v-if="file.status === 'error'" class="dot dot--err">!</view>
          <view v-if="file.status === 'uploading'" class="veil veil--cell">
            <view class="ring ring--sm" :style="ringStyle(file)"><view class="ring__in ring__in--sm"><text class="ring__tx ring__tx--sm">{{ file.progress }}%</text></view></view>
          </view>
          <view v-if="file.status === 'error'" class="errbar" @click.stop="onRetry(file)"><text>上传失败</text><text class="errbar__retry">重试</text></view>
          <view class="cell__name">{{ file.name }}</view>
          <view v-if="selectedUid === file.uid" class="cell__sel"><image :src="icon('check', '#ffffff')" mode="aspectFit" /></view>
        </view>
        <view v-if="canAdd" class="cell cell--add" @click="onChoose">
          <view class="addcard__plus addcard__plus--sm"><image :src="icon('plus', '#ffffff')" mode="aspectFit" /></view>
          <text class="cell__addt">添加</text>
        </view>
      </view>
      <!-- 选中后浮出的操作条 -->
      <view v-if="selectedFile && !disabled" class="selbar">
        <image v-if="isImage(selectedFile)" class="selbar__thumb" :src="selectedFile.path" mode="aspectFill" />
        <view v-else class="selbar__thumb selbar__thumb--doc"><image :src="icon('doc', '#5f718c')" mode="aspectFit" /></view>
        <view class="selbar__info"><text class="selbar__name">{{ selectedFile.name }}</text><text class="selbar__size">已选中 · {{ formatSize(selectedFile.size) }}</text></view>
        <view class="selbar__acts">
          <view class="miniact" @click="onPreview(selectedFile)"><image :src="icon('eye', '#2563eb')" mode="aspectFit" /></view>
          <view v-if="editable && isImage(selectedFile) && selectedFile.status !== 'uploading'" class="miniact" @click="onEdit(selectedFile)"><image :src="icon('rotate', '#2563eb')" mode="aspectFit" /></view>
          <view v-if="deletable" class="miniact miniact--del" @click="onRemove(selectedFile)"><image :src="icon('trash', '#e11d48')" mode="aspectFit" /></view>
        </view>
      </view>
    </block>

    <!-- ===== 布局三：文档列表（行卡片 + 右侧操作） ===== -->
    <block v-else>
      <view v-for="file in list" :key="file.uid" class="doc" @click="onPreview(file)">
        <view class="doc__ic" :class="'doc__ic--' + docKind(file)"><image :src="icon('doc', docColor(file))" mode="aspectFit" /></view>
        <view class="doc__info">
          <text class="doc__name">{{ file.name }}</text>
          <text class="doc__size">{{ formatSize(file.size) }} · {{ docExt(file) }}</text>
          <view v-if="file.status === 'uploading'" class="doc__bar"><view class="doc__bar-fill" :style="{ width: file.progress + '%' }" /></view>
          <view v-if="file.status === 'error'" class="doc__err" @click.stop="onRetry(file)">上传失败 · 点击重试</view>
        </view>
        <view v-if="!disabled" class="doc__acts" @click.stop>
          <view class="miniact" @click="onPreview(file)"><image :src="icon('eye', '#2563eb')" mode="aspectFit" /></view>
          <view v-if="deletable" class="miniact miniact--del" @click="onRemove(file)"><image :src="icon('trash', '#e11d48')" mode="aspectFit" /></view>
        </view>
      </view>
      <view v-if="canAdd" class="addcard addcard--doc" @click="onChoose">
        <view class="addcard__plus"><image :src="icon('plus', '#ffffff')" mode="aspectFit" /></view>
        <text class="addcard__t">添加文档</text>
      </view>
    </block>

    <!-- 手动上传按钮：关闭自动上传时显示 -->
    <view v-if="!autoUpload && pendingCount > 0 && !disabled" class="submit" @click="uploadAll">
      <image class="submit__ic" :src="icon('cloud', '#ffffff')" mode="aspectFit" />
      <text>上传 {{ pendingCount }} 个文件</text>
    </view>

    <!-- 编辑弹层：重命名 + 旋转（底部操作面板风格） -->
    <view v-if="editTarget" class="dlg" @click="editTarget = null">
      <view class="sheet" @click.stop>
        <view class="sheet__grab" />
        <text class="sheet__title">文件操作 · {{ editTarget.name }}</text>
        <view class="sheet__row" @click="onPreview(editTarget)">
          <image class="sheet__ic" :src="icon('eye', '#2563eb')" mode="aspectFit" /><text class="sheet__lb">全屏预览</text>
        </view>
        <view v-if="isImage(editTarget)" class="sheet__row" @click="onRotate">
          <image class="sheet__ic" :src="icon('rotate', '#2563eb')" mode="aspectFit" /><text class="sheet__lb">旋转 90°</text><text class="sheet__v">{{ editRotation }}°</text>
        </view>
        <view class="sheet__row sheet__row--rename">
          <image class="sheet__ic" :src="icon('edit', '#2563eb')" mode="aspectFit" />
          <input class="sheet__input" v-model="editName" placeholder="重命名" />
        </view>
        <view class="sheet__row sheet__row--del" @click="onSheetRemove">
          <image class="sheet__ic" :src="icon('trash', '#e11d48')" mode="aspectFit" /><text class="sheet__lb sheet__lb--del">删除文件</text>
        </view>
        <view class="sheet__actions">
          <view class="sheet__btn sheet__btn--cancel" @click="editTarget = null">取消</view>
          <view class="sheet__btn sheet__btn--ok" @click="onSaveEdit">保存</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { icon } from '@/utils/icon'
import {
  makeUid, formatSize, validateType, validateSize, calcChunkCount, createMockUploader,
  type UploadFile, type UploadFn,
} from '@/utils/file'

/**
 * 通用文件上传组件（方案 C：纯前端 + 图文分离布局）。
 * 只负责选择、校验、预览、编辑、删除与进度展示；上传动作由 uploader 注入，默认是模拟上传。
 * 三种布局由 maxCount / mode 自动推断，也可用 layout 覆盖：single 单图大卡 / grid 多图宫格 / list 文档列表。
 * 后端就绪后传入真实 uploader 即可，组件与页面代码无需改动。
 */
const props = withDefaults(defineProps<{
  modelValue?: UploadFile[]
  /** image=图片 / file=文档 / all=全部 */
  mode?: 'image' | 'file' | 'all'
  /** 类型白名单：MIME、image/* 通配、.pdf 扩展名 */
  accept?: string[]
  /** 单文件大小上限 MB，0=不限 */
  maxSize?: number
  /** 最大数量：1=单张，>1=多张 */
  maxCount?: number
  multiple?: boolean
  autoUpload?: boolean
  uploader?: UploadFn
  preview?: boolean
  editable?: boolean
  deletable?: boolean
  disabled?: boolean
  columns?: number
  tip?: string
  /** 布局：auto 自动推断 / single 单图大卡 / grid 宫格 / list 文档列表 */
  layout?: 'auto' | 'single' | 'grid' | 'list'
}>(), {
  modelValue: () => [],
  mode: 'image',
  accept: () => [],
  maxSize: 10,
  maxCount: 9,
  multiple: true,
  autoUpload: true,
  preview: true,
  editable: true,
  deletable: true,
  disabled: false,
  columns: 3,
  tip: '',
  layout: 'auto',
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: UploadFile[]): void
  (e: 'change', value: UploadFile[]): void
  (e: 'success', file: UploadFile): void
  (e: 'error', file: UploadFile): void
}>()

const list = ref<UploadFile[]>([...props.modelValue])
// 外部替换列表时同步（不做深度监听，避免与内部变更互相触发）
watch(() => props.modelValue, (v) => { if (v !== list.value) list.value = [...v] })

const canAdd = computed(() => list.value.length < props.maxCount)
const pendingCount = computed(() => list.value.filter((f) => f.status === 'ready').length)
// 默认注入模拟上传器；真实后端传入 uploader prop 即可覆盖
const activeUploader = computed(() => props.uploader || createMockUploader())

// auto 推断：单图为大卡，文档为列表，其余为宫格
const resolvedLayout = computed(() => {
  if (props.layout !== 'auto') return props.layout
  if (props.maxCount === 1) return 'single'
  if (props.mode === 'file') return 'list'
  return 'grid'
})
// 宫格当前选中项
const selectedUid = ref('')
const selectedFile = computed(() => list.value.find((f) => f.uid === selectedUid.value) || null)
function onSelect(file: UploadFile) {
  selectedUid.value = selectedUid.value === file.uid ? '' : file.uid
}

// 在途上传的取消标志，按 uid 保存；删除时置 true 中断对应请求
const signals = new Map<string, { cancelled: boolean }>()

function isImage(file: UploadFile): boolean {
  return file.type.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp)$/i.test(file.name)
}
function isLarge(file: UploadFile): boolean {
  return calcChunkCount(file.size) > 1
}
// 环形进度：conic-gradient 按百分比着色，内层实色挖空成环
function ringStyle(file: UploadFile) {
  return { background: `conic-gradient(#ffffff ${file.progress}%, rgba(255,255,255,0.28) ${file.progress}% 100%)` }
}
function docExt(file: UploadFile) {
  return (file.name.split('.').pop() || 'FILE').toUpperCase()
}
function docKind(file: UploadFile) {
  const ext = docExt(file).toLowerCase()
  if (ext === 'pdf') return 'pdf'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'xls'
  return 'doc'
}
function docColor(file: UploadFile) {
  const k = docKind(file)
  return k === 'pdf' ? '#e11d48' : k === 'xls' ? '#0f9d76' : '#2563eb'
}

/** 统一向外同步列表：v-model 与 change 都发，页面二选一监听即可 */
function sync() {
  const snapshot = [...list.value]
  emit('update:modelValue', snapshot)
  emit('change', snapshot)
}

/** 选择文件：按 mode 走不同入口；H5 用原生 input 以支持任意类型，小程序用 chooseMedia / chooseMessageFile */
function onChoose() {
  if (props.disabled) return
  const remain = props.maxCount - list.value.length
  if (remain <= 0) return
  const count = props.maxCount === 1 ? 1 : (props.multiple ? remain : 1)

  // #ifdef H5
  pickByInput(count)
  // #endif
  // #ifndef H5
  pickByUni(count)
  // #endif
}

// #ifdef H5
/** H5：动态 input[type=file]，accept 由配置拼接，读取为 blob URL */
function pickByInput(count: number) {
  const doc = (globalThis as any).document
  const input = doc.createElement('input')
  input.type = 'file'
  input.multiple = count > 1
  input.accept = acceptString()
  input.onchange = () => {
    const files = Array.from(input.files || []).slice(0, count)
    files.forEach((raw: any) => {
      addFile(raw.name, raw.size, raw.type, URL.createObjectURL(raw))
    })
  }
  input.click()
}
// #endif

// #ifndef H5
/** 小程序：图片用 chooseMedia，文档用 chooseMessageFile（从聊天选择，平台限制） */
function pickByUni(count: number) {
  if (props.mode === 'image') {
    uni.chooseMedia({
      count,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        res.tempFiles.forEach((f: any) => {
          addFile(f.fileName || `image_${Date.now()}.jpg`, f.size, f.fileType === 'image' ? 'image/jpeg' : '', f.tempFilePath)
        })
      },
    })
  } else {
    uni.chooseMessageFile({
      count,
      type: 'file',
      success: (res) => {
        res.tempFiles.forEach((f: any) => {
          addFile(f.name, f.size, f.type, f.path)
        })
      },
    })
  }
}
// #endif

/** 拼接 input accept：mode 限定 + accept 白名单 */
function acceptString(): string {
  if (props.accept.length) return props.accept.join(',')
  if (props.mode === 'image') return 'image/*'
  if (props.mode === 'file') return '.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv'
  return ''
}

/** 校验后入列；校验失败逐条提示但不中断其他文件 */
function addFile(name: string, size: number, type: string, path: string) {
  const t = type || guessTypeByName(name)
  const typeCheck = validateType({ name, type: t }, props.accept)
  if (!typeCheck.ok) { uni.showToast({ title: typeCheck.reason || '类型不支持', icon: 'none' }); return }
  const sizeCheck = validateSize({ size }, props.maxSize)
  if (!sizeCheck.ok) { uni.showToast({ title: sizeCheck.reason || '文件过大', icon: 'none' }); return }

  const file: UploadFile = { uid: makeUid(), name, size, type: t, path, status: 'ready', progress: 0 }
  list.value.push(file)
  sync()
  if (props.autoUpload) startUpload(file)
}

function guessTypeByName(name: string): string {
  const ext = name.split('.').pop()?.toLowerCase()
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(ext || '')) return `image/${ext === 'jpg' ? 'jpeg' : ext}`
  return ''
}

/** 启动单个文件上传，进度回写文件对象，结束后发事件 */
async function startUpload(file: UploadFile) {
  if (file.status === 'uploading') return
  const signal = { cancelled: false }
  signals.set(file.uid, signal)
  file.status = 'uploading'
  file.progress = 0
  file.error = ''
  sync()

  try {
    const res = await activeUploader.value(file, (percent) => { file.progress = percent }, signal)
    if (signal.cancelled) return
    file.url = res.url
    file.status = 'success'
    file.progress = 100
    emit('success', file)
  } catch (e) {
    if (signal.cancelled) return
    file.status = 'error'
    file.error = e instanceof Error ? e.message : '上传失败'
    emit('error', file)
  } finally {
    signals.delete(file.uid)
    sync()
  }
}

/** 手动上传：把所有 ready 的文件依次上传 */
function uploadAll() {
  list.value.filter((f) => f.status === 'ready').forEach((f) => startUpload(f))
}

function onRetry(file: UploadFile) { startUpload(file) }

/** 删除：先取消在途上传，再从列表移除 */
function onRemove(file: UploadFile) {
  const signal = signals.get(file.uid)
  if (signal) signal.cancelled = true
  list.value = list.value.filter((f) => f.uid !== file.uid)
  if (selectedUid.value === file.uid) selectedUid.value = ''
  if (editTarget.value?.uid === file.uid) editTarget.value = null
  sync()
}

/** 预览：图片走 previewImage，文档尝试 openDocument */
function onPreview(file: UploadFile) {
  if (!props.preview) return
  if (isImage(file)) {
    const urls = list.value.filter(isImage).map((f) => f.path)
    uni.previewImage({ urls, current: file.path })
  } else {
    // #ifdef MP-WEIXIN
    uni.openDocument({ filePath: file.path, showMenu: true })
    // #endif
    // #ifdef H5
    ;(globalThis as any).open(file.path)
    // #endif
  }
}

// 编辑弹层状态
const editTarget = ref<UploadFile | null>(null)
const editName = ref('')
const editRotation = ref(0)

function onEdit(file: UploadFile) {
  editTarget.value = file
  editName.value = file.name
  editRotation.value = file.rotation || 0
}
function onRotate() { editRotation.value = (editRotation.value + 90) % 360 }
function onSaveEdit() {
  if (!editTarget.value) return
  editTarget.value.name = editName.value || editTarget.value.name
  editTarget.value.rotation = editRotation.value
  sync()
  editTarget.value = null
}
function onSheetRemove() {
  if (editTarget.value) onRemove(editTarget.value)
}

defineExpose({ uploadAll, clear: () => { list.value = []; selectedUid.value = ''; sync() } })
</script>

<style lang="scss" scoped>
/* 说明：全部间距用 margin 实现，不使用 flex/grid gap（部分旧版 iOS WebView 不支持 gap）。
   WXSS 不支持通配符选择器，故用具体类名的相邻兄弟（& + &）替代"* + *"。
   所有规则逐层嵌套在 .uploader 内，不写平级选择器。 */
.uploader {
  width: 100%;

  .uploader__tip {
    font-size: 21rpx;
    color: #93a3b8;
    margin-bottom: 16rpx;
    line-height: 1.5;
  }

  /* ===== 通用：迷你状态点 / 环形进度 / 遮罩 ===== */
  /* 状态角标置于右上角：避开左下角可能叠加的内容，符合"完成标记在右"的视觉习惯 */
  .dot {
    position: absolute; top: 10rpx; right: 10rpx; width: 30rpx; height: 30rpx;
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
    z-index: 3; border: 2rpx solid rgba(255,255,255,.95); box-shadow: 0 2rpx 8rpx rgba(9,20,40,.22);

    &.dot--ok { background: #0f9d76; }
    &.dot--err { background: #e11d48; color: #fff; font-size: 18rpx; font-weight: 700; }

    .dot-ic { width: 18rpx; height: 18rpx; }
  }

  .veil {
    position: absolute; inset: 0; background: rgba(9,20,40,.36);
    display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 2;

    /* 原 gap:12rpx —— 由标签的上边距承担 */
    .veil__lb { font-size: 20rpx; color: rgba(255,255,255,.92); margin-top: 12rpx; }

    .ring {
      width: 84rpx; height: 84rpx; border-radius: 50%;
      display: flex; align-items: center; justify-content: center;

      &.ring--sm { width: 62rpx; height: 62rpx; }

      .ring__in {
        width: 66rpx; height: 66rpx; border-radius: 50%; background: rgba(9,20,40,.62);
        display: flex; align-items: center; justify-content: center;

        &.ring__in--sm { width: 48rpx; height: 48rpx; }
      }

      .ring__tx {
        color: #fff; font-size: 21rpx; font-weight: 700;
        font-family: "DIN Alternate", "Bahnschrift", sans-serif;

        &.ring__tx--sm { font-size: 16rpx; }
      }
    }

    /* 宫格遮罩可带 --cell 修饰，尺寸由 .ring--sm 承担 */
    &.veil--cell { }
  }

  .errbar {
    position: absolute; left: 0; right: 0; bottom: 0; padding: 8rpx 12rpx;
    background: linear-gradient(180deg, transparent, rgba(225,29,72,.9));
    display: flex; align-items: center; justify-content: space-between; z-index: 3;

    text { font-size: 17rpx; color: #fff; }
    .errbar__retry { font-weight: 600; text-decoration: underline; }
  }

  /* ===== 布局一：单图大卡 ===== */
  .single {
    background: #fff; border: 1rpx solid rgba(24,48,88,.08); border-radius: 24rpx;
    padding: 16rpx; box-shadow: 0 1px 3px rgba(21,36,61,.05), 0 10px 30px rgba(21,36,61,.07);
    margin-bottom: 16rpx;

    .single__thumb {
      position: relative; width: 100%; height: 320rpx; border-radius: 16rpx; overflow: hidden;
      background: linear-gradient(135deg,#16307a,#2563eb 55%,#0e9aa7);
    }

    .single__img {
      width: 100%; height: 100%; display: block;

      &.single__img--doc { display: flex; align-items: center; justify-content: center; background: #f5f8fd; }
    }

    .single__docic { width: 110rpx; height: 110rpx; }

    /* 操作条：浅底分离，线性图标 + 文字 */
    .opbar {
      display: flex; align-items: stretch; background: #fbfcfe;
      border: 1rpx solid rgba(24,48,88,.08); border-radius: 16rpx;
      margin-top: 16rpx; overflow: hidden;

      .op {
        flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 16rpx 0; position: relative;

        /* 原 gap:6rpx —— 由文字上边距承担 */
        .op__tx { font-size: 19rpx; color: #5f718c; font-weight: 500; margin-top: 6rpx; }
        .op__ic { width: 34rpx; height: 34rpx; }
        .op__ic--hi { /* 蓝色图标已由 icon() 注入 */ }
        .op__tx--del { color: #e11d48; }
      }

      .op + .op::before {
        content: ""; position: absolute; left: 0; top: 22%; height: 56%; width: 1rpx;
        background: rgba(24,48,88,.08);
      }
    }

    .meta {
      display: flex; align-items: center; margin-top: 16rpx; padding: 0 4rpx;

      .meta__info {
        flex: 1; min-width: 0; display: flex; flex-direction: column;
        .meta__name { font-size: 22rpx; color: #15243d; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        /* 原 meta__info gap:4rpx */
        .meta__size { font-size: 18rpx; color: #93a3b8; font-family: "DIN Alternate", "Bahnschrift", sans-serif; margin-top: 4rpx; }
        .meta__chunk { color: #c8a45c; }
      }

      /* 原 meta gap:12rpx —— 由右侧状态块左边距承担 */
      .meta__info + .state { margin-left: 12rpx; }

      .state {
        display: flex; align-items: center; font-size: 18rpx; padding: 8rpx 16rpx;
        border-radius: 30rpx; flex-shrink: 0;

        /* 原 gap:8rpx —— 由圆点右边距承担 */
        .state__dot { width: 10rpx; height: 10rpx; border-radius: 50%; background: #0f9d76; margin-right: 8rpx; }
        &.state--ok { color: #0f9d76; background: rgba(15,157,118,.09); }
        &.state--err { color: #e11d48; background: rgba(225,29,72,.09); }
      }
    }
  }

  /* ===== 通用添加卡 ===== */
  .addcard {
    border: 2rpx dashed rgba(37,99,235,.38); border-radius: 20rpx;
    background: linear-gradient(135deg,#f7faff,#f0f6ff);
    display: flex; flex-direction: column; align-items: center; justify-content: center;

    .addcard__plus {
      width: 56rpx; height: 56rpx; border-radius: 50%;
      background: var(--grad, linear-gradient(135deg,#16295c,#2563eb));
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 6rpx 16rpx rgba(37,99,235,.3); margin-bottom: 12rpx;

      image { width: 28rpx; height: 28rpx; }
      &.addcard__plus--sm { width: 44rpx; height: 44rpx; margin-bottom: 8rpx; box-shadow: none; }
    }

    .addcard__t { font-size: 21rpx; color: #2563eb; font-weight: 600; }
    .addcard__s { font-size: 17rpx; color: #93a3b8; margin-top: 6rpx; }

    &.addcard--single { height: 200rpx; }
    /* 原 addcard--doc gap:14rpx —— 由文字左边距承担 */
    &.addcard--doc { height: 108rpx; flex-direction: row; .addcard__t { margin-left: 14rpx; } .addcard__plus { margin-bottom: 0; width: 44rpx; height: 44rpx; } }
  }

  /* ===== 布局二：多图宫格 ===== */
  /* 原 grid gap:16rpx —— 容器负 margin 抵消子项外边距，等价于 16rpx 间距且兼容旧 iOS */
  .grid {
    display: grid;
    margin: -8rpx;

    .cell { margin: 8rpx; }
  }

  .cell {
    position: relative; aspect-ratio: 1; border-radius: 16rpx; overflow: hidden;
    background: #eef2f8; border: 1rpx solid rgba(24,48,88,.08);

    &.cell--on { outline: 4rpx solid #2563eb; outline-offset: -2rpx; }

    .cell__img {
      width: 100%; height: 100%; display: block;
      &.cell__img--doc { display: flex; align-items: center; justify-content: center; background: #f5f8fd; }
    }

    .cell__docic { width: 72rpx; height: 72rpx; }

    .cell__name {
      position: absolute; left: 0; right: 0; bottom: 0; padding: 18rpx 10rpx 8rpx;
      background: linear-gradient(180deg, transparent, rgba(9,20,40,.68));
      font-size: 17rpx; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; z-index: 2;
    }

    .cell__sel {
      position: absolute; top: 8rpx; right: 8rpx; width: 30rpx; height: 30rpx; border-radius: 50%;
      background: #2563eb; border: 2rpx solid #fff;
      display: flex; align-items: center; justify-content: center; z-index: 4;

      image { width: 18rpx; height: 18rpx; }
    }

    &.cell--add {
      border: 2rpx dashed rgba(37,99,235,.38); background: linear-gradient(135deg,#f7faff,#eef5ff);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
    }

    .cell__addt { font-size: 18rpx; color: #2563eb; font-weight: 600; }
  }

  /* 选中浮出操作条 */
  .selbar {
    display: flex; align-items: center; background: #fff;
    border: 1rpx solid rgba(24,48,88,.08); border-radius: 18rpx; padding: 14rpx 16rpx;
    margin-top: 18rpx; box-shadow: 0 1px 3px rgba(21,36,61,.05), 0 10px 30px rgba(21,36,61,.07);

    /* 原 gap:14rpx —— 由后续块左边距承担 */
    .selbar__thumb {
      width: 60rpx; height: 60rpx; border-radius: 12rpx; flex-shrink: 0;
      &.selbar__thumb--doc { background: #f5f8fd; display: flex; align-items: center; justify-content: center; padding: 10rpx; }
    }

    .selbar__info {
      flex: 1; min-width: 0; display: flex; flex-direction: column;
      .selbar__name { font-size: 21rpx; color: #15243d; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      /* 原 selbar__info gap:4rpx */
      .selbar__size { font-size: 17rpx; color: #93a3b8; margin-top: 4rpx; }
    }

    .selbar__thumb + .selbar__info { margin-left: 14rpx; }
    .selbar__info + .selbar__acts { margin-left: 14rpx; }
    .selbar__acts { display: flex; flex-shrink: 0; }
  }

  /* 通用迷你操作按钮 */
  .miniact {
    width: 56rpx; height: 56rpx; border-radius: 14rpx; background: #f2f6fc;
    border: 1rpx solid rgba(24,48,88,.06); display: flex; align-items: center; justify-content: center;

    image { width: 30rpx; height: 30rpx; }
    &.miniact--del { background: rgba(225,29,72,.07); border-color: rgba(225,29,72,.14); }
    /* 原 selbar__acts / doc__acts gap:10rpx */
    & + & { margin-left: 10rpx; }
  }

  /* ===== 布局三：文档列表 ===== */
  .doc {
    display: flex; align-items: center; background: #fff;
    border: 1rpx solid rgba(24,48,88,.08); border-radius: 18rpx; padding: 18rpx;
    box-shadow: 0 1px 3px rgba(21,36,61,.05), 0 10px 30px rgba(21,36,61,.07);
    margin-bottom: 14rpx;

    .doc__ic {
      width: 72rpx; height: 72rpx; border-radius: 16rpx; display: flex;
      align-items: center; justify-content: center; flex-shrink: 0;

      image { width: 38rpx; height: 38rpx; }
      &.doc__ic--pdf { background: rgba(225,29,72,.09); }
      &.doc__ic--xls { background: rgba(15,157,118,.10); }
      &.doc__ic--doc { background: rgba(37,99,235,.09); }
    }

    /* 原 doc gap:18rpx */
    .doc__ic + .doc__info { margin-left: 18rpx; }
    .doc__info + .doc__acts { margin-left: 18rpx; }

    .doc__info {
      flex: 1; min-width: 0; display: flex; flex-direction: column;
      .doc__name { font-size: 22rpx; color: #15243d; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      /* 原 doc__info gap:6rpx */
      .doc__size { font-size: 17rpx; color: #93a3b8; font-family: "DIN Alternate", "Bahnschrift", sans-serif; margin-top: 6rpx; }
      .doc__bar { height: 6rpx; border-radius: 6rpx; background: #eef2f8; margin-top: 6rpx; overflow: hidden;
        .doc__bar-fill { height: 100%; border-radius: 6rpx; background: linear-gradient(90deg,#2563eb,#0e9aa7); }
      }
      .doc__err { font-size: 17rpx; color: #e11d48; margin-top: 4rpx; }
    }

    .doc__acts {
      display: flex; flex-shrink: 0;
      /* 文档行的操作按钮更小一号 */
      .miniact { width: 52rpx; height: 52rpx; border-radius: 12rpx; image { width: 28rpx; height: 28rpx; } }
    }
  }

  /* 手动上传按钮 */
  .submit {
    margin-top: 20rpx; height: 84rpx; border-radius: 22rpx;
    background: linear-gradient(135deg,#14285a,#1e40af 55%,#2b5bd7);
    display: flex; align-items: center; justify-content: center;
    color: #fff; font-size: 26rpx; font-weight: 600; box-shadow: 0 10px 24px rgba(22,41,92,.3);

    /* 原 gap:14rpx */
    .submit__ic { width: 36rpx; height: 36rpx; margin-right: 14rpx; }
  }

  /* 编辑弹层：底部操作面板风格 */
  .dlg {
    position: fixed; left: 0; top: 0; right: 0; bottom: 0;
    background: rgba(9,20,40,.42); z-index: 1000; display: flex; align-items: flex-end;

    .sheet {
      width: 100%; background: #fff; border-radius: 30rpx 30rpx 0 0;
      padding: 14rpx 28rpx 36rpx; box-shadow: 0 -10rpx 40rpx rgba(9,20,40,.18);

      .sheet__grab { width: 64rpx; height: 8rpx; border-radius: 8rpx; background: rgba(24,48,88,.14); margin: 0 auto 20rpx; }
      .sheet__title { display: block; font-size: 26rpx; font-weight: 600; color: #15243d; text-align: center; margin-bottom: 20rpx; }

      .sheet__row {
        display: flex; align-items: center; padding: 22rpx 20rpx;
        border-radius: 16rpx; background: #f7f9fd; margin-bottom: 12rpx;

        &.sheet__row--del { background: rgba(225,29,72,.07); }
      }

      .sheet__ic { width: 36rpx; height: 36rpx; flex-shrink: 0; }
      /* 原 sheet__row gap:18rpx —— 由文字/输入框左边距承担，v 保留 auto 右对齐 */
      .sheet__ic + .sheet__lb { margin-left: 18rpx; }
      .sheet__ic + .sheet__input { margin-left: 18rpx; }

      .sheet__lb {
        font-size: 25rpx; color: #15243d; font-weight: 500;
        &.sheet__lb--del { color: #e11d48; }
      }

      .sheet__v { margin-left: auto; font-size: 22rpx; color: #93a3b8; font-family: "DIN Alternate", "Bahnschrift", sans-serif; }
      .sheet__input { flex: 1; height: 60rpx; font-size: 25rpx; color: #15243d; background: transparent; }

      /* 原 sheet__actions gap:16rpx */
      .sheet__actions { display: flex; margin-top: 20rpx; }

      .sheet__btn {
        flex: 1; height: 84rpx; border-radius: 20rpx; display: flex; align-items: center; justify-content: center;
        font-size: 26rpx; font-weight: 600;

        & + & { margin-left: 16rpx; }
        &.sheet__btn--cancel { background: #f1f4f9; color: #5f718c; }
        &.sheet__btn--ok { background: linear-gradient(135deg,#14285a,#1e40af); color: #fff; }
      }
    }
  }
}
</style>
