/**
 * 文件上传工具层（方案 C：纯前端、不依赖后端）。
 * 职责：定义文件数据契约、类型/大小校验、分片计算，以及内置的 mock uploader（模拟进度）。
 * 后端就绪后，只需向 FileUploader 注入同签名的 uploader 函数即可替换，组件与页面无需改动。
 */

/** 单条文件的状态机 */
export type UploadStatus = 'ready' | 'uploading' | 'success' | 'error'

/** 文件数据模型：组件与页面之间传递的唯一结构 */
export interface UploadFile {
  uid: string                 // 本地唯一标识（生成后不变，用作列表 key 与取消依据）
  name: string                // 文件名
  size: number                // 字节数
  type: string                // MIME 类型，如 image/jpeg
  path: string                // 本地临时路径 / H5 blob URL，用于预览
  status: UploadStatus
  progress: number            // 0-100
  url?: string                // 上传成功后的远程地址（mock 下为本地 path）
  error?: string
  rotation?: number           // 编辑：累计旋转角度，预览时可用
}

/** 上传函数契约：组件只依赖此签名，不关心数据去哪 */
export type UploadFn = (
  file: UploadFile,
  onProgress: (percent: number) => void,
  signal?: { cancelled: boolean },
) => Promise<{ url: string }>

/** 校验结果 */
export interface ValidateResult { ok: boolean; reason?: string }

/** 分片配置 */
export interface ChunkConfig {
  thresholdMB: number   // 超过该大小才走分片；小文件一次性传
  chunkSizeMB: number   // 每片大小
}

const DEFAULT_CHUNK: ChunkConfig = { thresholdMB: 5, chunkSizeMB: 2 }

/** 生成简单唯一 id（前端足够，无需 uuid 依赖） */
export function makeUid(): string {
  return `f_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/** 字节数转可读文本 */
export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/**
 * 类型校验：accept 支持 MIME（image/jpeg）、通配前缀（image/）与扩展名（.pdf）。
 * 只做白名单匹配，空数组表示不限制。
 */
export function validateType(file: { name: string; type: string }, accept: string[]): ValidateResult {
  if (!accept.length) return { ok: true }
  const name = file.name.toLowerCase()
  const mime = (file.type || '').toLowerCase()
  const matched = accept.some((rule) => {
    const r = rule.toLowerCase()
    if (r.startsWith('.')) return name.endsWith(r)
    if (r.endsWith('/*')) return mime.startsWith(r.slice(0, -1))
    return mime === r
  })
  return matched ? { ok: true } : { ok: false, reason: `不支持的文件类型（${file.type || name.split('.').pop()}）` }
}

/** 大小校验：maxSizeMB <= 0 表示不限制 */
export function validateSize(file: { size: number }, maxSizeMB: number): ValidateResult {
  if (maxSizeMB > 0 && file.size > maxSizeMB * 1024 * 1024) {
    return { ok: false, reason: `文件超过 ${maxSizeMB}MB 上限` }
  }
  return { ok: true }
}

/** 计算分片数量；未达阈值返回 1（即单片） */
export function calcChunkCount(size: number, config: ChunkConfig = DEFAULT_CHUNK): number {
  const threshold = config.thresholdMB * 1024 * 1024
  if (size <= threshold) return 1
  const chunk = config.chunkSizeMB * 1024 * 1024
  return Math.ceil(size / chunk)
}

/** 单片模拟上传耗时：按每片固定速率 + 少量随机，保证演示时进度可见但不拖沓 */
function mockChunkDelay(chunkBytes: number): number {
  const mb = chunkBytes / 1024 / 1024
  return Math.max(120, Math.min(900, mb * 260))
}

/**
 * 内置 mock uploader：按分片逐片推进，聚合总进度。
 * - 每片内部用 setInterval 递增百分比，模拟真实上传的过程；
 * - 不在任何地方持久化文件，成功时把本地 path 当作 url 返回；
 * - signal.cancelled 用于组件取消上传时中断。
 * 真实后端上传函数应保持同样签名，替换后进度、取消、分片逻辑由后端驱动。
 */
export function createMockUploader(chunkConfig: ChunkConfig = DEFAULT_CHUNK): UploadFn {
  return (file, onProgress, signal) => new Promise((resolve, reject) => {
    const total = calcChunkCount(file.size, chunkConfig)
    let done = 0

    const uploadNextChunk = () => {
      if (signal?.cancelled) { reject(new Error('已取消上传')); return }
      if (done >= total) {
        onProgress(100)
        resolve({ url: file.path }) // 方案 C：无远程地址，用本地路径占位
        return
      }

      const delay = mockChunkDelay(file.size / total)
      const step = Math.max(2, Math.floor(100 / Math.max(6, delay / 40)))
      let chunkPercent = 0
      const timer = setInterval(() => {
        if (signal?.cancelled) {
          clearInterval(timer)
          reject(new Error('已取消上传'))
          return
        }
        chunkPercent = Math.min(100, chunkPercent + step)
        // 总进度 = 已完成片 + 当前片占比
        onProgress(Math.min(99, Math.round(((done + chunkPercent / 100) / total) * 100)))
        if (chunkPercent >= 100) {
          clearInterval(timer)
          done += 1
          // 用宏任务衔接下一片，让 UI 有机会刷新
          setTimeout(uploadNextChunk, 30)
        }
      }, 40)
    }

    uploadNextChunk()
  })
}
