/**
 * Mock 数据：与效果图 V3 完全一致，用于原型展示 / 后端未就绪时降级。
 * 后端就绪后，可通过 src/api/index.ts 中的 USE_MOCK 开关切换为真实接口。
 */

export interface KpiItem {
  key: string
  label: string
  value: string
  unit: string
  delta: string
  color: string
  icon: string
  spark: number[]
}

export interface WorkOrder {
  id: string
  name: string
  type: string
  time: string
  status: 'urgent' | 'doing' | 'pending' | 'done'
  statusText: string
  progress: number
}

export interface AlertItem {
  device: string
  title: string
  detail: string
  level: 'serious' | 'warn' | 'info'
  levelText: string
  time: string
}

export interface DeviceItem {
  code: string
  name: string
  status: string
  statusType: 'green' | 'amber'
  load: string
  extra: string
}

/** 工作台核心数据 */
export const overview = {
  factory: '一号工厂 · 装配车间',
  user: '宋腾',
  date: '2026年12月15日 星期二',
  greeting: '产线运行平稳',
  output: 12480,
}

/** 工作台 KPI */
export const kpis: KpiItem[] = [
  { key: 'online', label: '设备在线率', value: '96.2', unit: '%', delta: '↑ 1.4%', color: '#2563eb', icon: 'monitor', spark: [13, 10, 12, 6, 8, 3, 5] },
  { key: 'order', label: '工单完成率', value: '87', unit: '%', delta: '↑ 3.1%', color: '#0e9aa7', icon: 'doc', spark: [12, 13, 8, 10, 5, 6, 2] },
  { key: 'energy', label: '综合能耗', value: '3,420', unit: 'kWh', delta: '↓ 2.6%', color: '#d97706', icon: 'energy', spark: [4, 6, 5, 9, 8, 12, 11] },
  { key: 'quality', label: '一次合格率', value: '98.6', unit: '%', delta: '↑ 0.5%', color: '#0f9d76', icon: 'quality', spark: [11, 9, 10, 7, 6, 4, 3] },
]

/** 快捷入口 */
export const quickEntries = [
  { key: 'ai', label: 'AI 助手', icon: 'robot', gradient: 'grad-dark' },
  { key: 'order', label: '工单', icon: 'doc', gradient: 'blue' },
  { key: 'device', label: '设备', icon: 'box', gradient: 'cyan' },
  { key: 'energy', label: '能耗', icon: 'energy', gradient: 'amber' },
  { key: 'quality', label: '质检', icon: 'quality', gradient: 'green' },
  { key: 'plan', label: '排程', icon: 'calendar', gradient: 'purple' },
  { key: 'trace', label: '追溯', icon: 'trace', gradient: 'pink' },
  { key: 'more', label: '更多', icon: 'grid', gradient: 'slate' },
]

/** 待办事项 */
export const todos = [
  { key: '1', title: 'CNC-02 主轴异响维修', type: '维保工单 · 10:24', icon: 'doc', tag: '紧急', tagType: 'red' },
  { key: '2', title: '批次 A2612 终检复检', type: '质检任务 · 09:40', icon: 'quality', tag: '待办', tagType: 'amber' },
  { key: '3', title: '装配线 3# 设备点检', type: '日常点检 · 昨天', icon: 'box', tag: '进行中', tagType: 'blue' },
]

/** 设备状态环 */
export const deviceStats = {
  total: 24,
  running: 21,
  online: 3,
  alert: 2,
  offline: 1,
  ring: 'conic-gradient(#2563eb 0 79%, #0f9d76 79% 96%, #e11d48 96% 100%)',
}

/** 实时吞吐曲线 */
export const throughput = {
  current: '1,284 /s',
  points: [50, 42, 46, 30, 36, 22, 28, 16, 24, 12, 20, 8, 14],
}

/** 告警列表 */
export const alerts: AlertItem[] = [
  { device: 'CNC-02', title: 'CNC-02 主轴温度过高', detail: '86°C · 阈值 75°C', level: 'serious', levelText: '严重', time: '14:32' },
  { device: 'ASM-03', title: '装配线 3# 气压偏低', detail: '0.42MPa · 阈值 0.5', level: 'warn', levelText: '警告', time: '13:58' },
  { device: 'IMM-01', title: '注塑机 1# 维护提醒', detail: '运行 720h · 待维保', level: 'info', levelText: '提示', time: '11:20' },
]

/** 设备状态列表 */
export const devices: DeviceItem[] = [
  { code: 'CNC-01', name: '数控加工中心', status: '运行', statusType: 'green', load: '负载 78%', extra: '温度 62°C' },
  { code: 'ASM-03', name: '自动装配线', status: '运行', statusType: 'green', load: '负载 65%', extra: '正常' },
  { code: 'IMM-01', name: '注塑机', status: '告警', statusType: 'amber', load: '待维保', extra: '运行 720h' },
]

/** 工单列表 */
export const workOrders: WorkOrder[] = [
  { id: 'WO-20261215-018', name: 'CNC-02 主轴异响排查维修', type: '设备维修 · 负责人 宋腾', time: '14:32 创建', status: 'urgent', statusText: '紧急', progress: 35 },
  { id: 'WO-20261215-015', name: '装配线 3# 日常点检', type: '设备点检 · 负责人 李工', time: '11:08 创建', status: 'doing', statusText: '进行中', progress: 70 },
  { id: 'WO-20261214-042', name: '批次 A2612 终检复检', type: '质量检验 · 负责人 王质检', time: '昨天 16:40', status: 'pending', statusText: '待处理', progress: 10 },
  { id: 'WO-20261214-031', name: '注塑机 2# 模具更换', type: '设备维修 · 负责人 张工', time: '昨天 09:15', status: 'done', statusText: '已完成', progress: 100 },
]

/**
 * 分页演示用的工单池：以 4 种状态模板循环生成 48 条，供列表组件触底加载。
 * 切换 USE_MOCK 后，这一整段由真实 /workorders?page&pageSize 接口替代。
 */
export const workOrderPool: WorkOrder[] = Array.from({ length: 48 }, (_, i) => {
  const tpl = workOrders[i % workOrders.length]
  return { ...tpl, id: `WO-${String(20261200 + i).padStart(8, '0')}` }
})

/** 个人中心 */
export const profile = {
  name: '宋腾',
  role: '生产主管 · 一号工厂',
  badge: '管理员',
  avatar: '宋',
  stats: [
    { value: '48', label: '经手工单' },
    { value: '24', label: '负责设备' },
    { value: '3', label: '未读消息' },
  ],
}

/** AI 助手预置对话 */
export const chatSeed = {
  greeting: '您好，我是智造脉搏运营助手。可以问我产线、设备、工单、能耗等问题 🤖',
  quickQuestions: ['查询今日能耗', '未处理工单', '质量合格率', '联网行业动态'],
}

/** 模拟 AI 回答（关键词 → 回答） */
export function mockAiReply(question: string): string {
  if (question.includes('产线') || question.includes('运行')) {
    return '今日一号工厂装配车间运行平稳：设备在线率 96.2%，今日产量 12,480 件（较昨日 ↑8.2%），一次合格率 98.6%。当前有 2 条设备告警需关注。'
  }
  if (question.includes('CNC')) {
    return 'CNC-02 主轴温度 86°C，超过阈值 75°C，已生成紧急维修工单 WO-20261215-018，负责人宋腾，处理中（进度 35%）。'
  }
  if (question.includes('能耗')) {
    return '今日综合能耗 3,420 kWh，较昨日下降 2.6%。其中动力占 68%、照明占 12%、空调 20%。'
  }
  if (question.includes('工单')) {
    return '当前共有 48 张工单：待处理 12 张、进行中 9 张、已完成 27 张。其中紧急工单 1 张（WO-20261215-018）。'
  }
  if (question.includes('质量') || question.includes('合格')) {
    return '今日一次合格率 98.6%，较昨日提升 0.5%。抽检 320 批次，不合格 4 批次，已全部生成复检任务。'
  }
  return '已收到您的问题。这是原型演示模式，接入后端 AI 服务后即可基于平台数据与联网能力为您生成真实答案。'
}
