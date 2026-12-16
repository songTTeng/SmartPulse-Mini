/**
 * API 统一出口
 * USE_MOCK = true  → 使用内置 mock 数据（原型演示，无需后端）
 * USE_MOCK = false → 走真实 NestJS 接口（后端就绪后切换）
 */
import { request, setToken } from './request'
import * as mock from './mock'

export const USE_MOCK = true

/** 分页组件约定的取数参数，导出供页面 loader 标注类型 */
export interface PageParams { page: number; pageSize: number }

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

  /** 工单分页：status 传 'all' 表示不筛选，供 PagedList 的 loader 使用 */
  workOrderPage: (page: number, pageSize: number, status: string): Promise<{ list: any[]; total: number }> => {
    if (USE_MOCK) {
      const pool = status === 'all'
        ? mock.workOrderPool
        : mock.workOrderPool.filter((o) => o.status === status)
      const list = pool.slice((page - 1) * pageSize, page * pageSize)
      return Promise.resolve({ list, total: pool.length })
    }
    return request({ url: '/work-orders', data: { page, pageSize, status } })
  },

  aiChat: (question: string): Promise<{ answer: string }> =>
    USE_MOCK
      ? Promise.resolve({ answer: mock.mockAiReply(question) })
      : request<{ answer: string }>({ url: '/agent/chat', method: 'POST', data: { question } }),
}
