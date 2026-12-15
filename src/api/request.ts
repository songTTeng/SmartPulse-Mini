/**
 * uni.request 统一封装
 * - 自动携带 token
 * - 统一响应解包（兼容后端 { code, data, message } 结构）
 * - 统一错误处理与登录态失效跳转
 */

const BASE_URL = 'http://localhost:3000' // NestJS 后端地址，按实际环境修改
const TOKEN_KEY = 'smartpulse_token'

interface ApiResponse<T> {
  code: number
  data: T
  message?: string
}

export function getToken(): string {
  return uni.getStorageSync(TOKEN_KEY) || ''
}

export function setToken(token: string): void {
  uni.setStorageSync(TOKEN_KEY, token)
}

export function clearToken(): void {
  uni.removeStorageSync(TOKEN_KEY)
}

export function request<T>(options: {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  baseUrl?: string
}): Promise<T> {
  const token = getToken()
  return new Promise((resolve, reject) => {
    uni.request({
      url: (options.baseUrl ?? BASE_URL) + options.url,
      method: options.method ?? 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      success: (res) => {
        const body = res.data as ApiResponse<T>
        if (res.statusCode === 200 && (body.code === 0 || body.code === 200)) {
          resolve(body.data)
        } else if (res.statusCode === 401) {
          clearToken()
          uni.reLaunch({ url: '/pages/login/login' })
          reject(new Error('登录态已失效'))
        } else {
          uni.showToast({ title: body?.message || '请求失败', icon: 'none' })
          reject(new Error(body?.message || '请求失败'))
        }
      },
      fail: (err) => {
        uni.showToast({ title: '网络异常', icon: 'none' })
        reject(err)
      },
    })
  })
}
