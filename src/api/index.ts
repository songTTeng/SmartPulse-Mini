/**
 * API 统一出口
 * USE_MOCK = true  → 使用内置 mock 数据（原型演示，无需后端）
 * USE_MOCK = false → 走真实 NestJS 接口（后端就绪后切换）
 */
import { request, setToken } from './request'
import * as mock from './mock'

export const USE_MOCK = true

export const api = {
  login: async (username: string, password: string) => {
    if (USE_MOCK) {
      // 演示模式：任意账号密码可登录
      setToken(`${username}:${Date.now()}`)
      return { token: 'mock-token', user: { name: '宋腾', role: '生产主管' } }
    }
    const res = await request<{ token: string }>({
      url: '/auth/login',
      method: 'POST',
      data: { username, password },
    })
    setToken(res.token)
    return res
  },

  overview: () => (USE_MOCK ? Promise.resolve(mock.overview) : request({ url: '/dashboard/overview' })),
  kpis: () => (USE_MOCK ? Promise.resolve(mock.kpis) : request({ url: '/dashboard/kpis' })),
  todos: () => (USE_MOCK ? Promise.resolve(mock.todos) : request({ url: '/dashboard/todos' })),
  deviceStats: () => (USE_MOCK ? Promise.resolve(mock.deviceStats) : request({ url: '/devices/stats' })),
  throughput: () => (USE_MOCK ? Promise.resolve(mock.throughput) : request({ url: '/devices/throughput' })),
  alerts: () => (USE_MOCK ? Promise.resolve(mock.alerts) : request({ url: '/devices/alerts' })),
  devices: () => (USE_MOCK ? Promise.resolve(mock.devices) : request({ url: '/devices' })),
  workOrders: () => (USE_MOCK ? Promise.resolve(mock.workOrders) : request({ url: '/work-orders' })),
  profile: () => (USE_MOCK ? Promise.resolve(mock.profile) : request({ url: '/user/profile' })),
  aiChat: (question: string): Promise<{ answer: string }> =>
    USE_MOCK
      ? Promise.resolve({ answer: mock.mockAiReply(question) })
      : request<{ answer: string }>({ url: '/agent/chat', method: 'POST', data: { question } }),
}

export { clearToken } from './request'
