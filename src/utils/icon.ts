/**
 * 矢量图标方案：使用内联 base64 SVG，避免依赖字体图标或图片资源。
 * 通过 icon(name) 返回可直接用于 <image :src> 的 data URI。
 * 图标统一为描边风格，颜色通过 stroke 注入（默认深蓝 -- 与浅色高端主题一致）。
 */

const STROKE = '#2563eb' // 默认主题蓝

const paths: Record<string, string> = {
  pulse: '<path d="M2 12h4l2.5-7 4 14 2.5-7H22"/>',
  back: '<path d="M15 18l-6-6 6-6"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 12l3-3 2 2 4-4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
  robot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M8 4h8M9 13h.01M15 13h.01M9 17h6"/><circle cx="12" cy="2.5" r="1"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 0 1-3.4 0"/>',
  pin: '<path d="M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13z"/><circle cx="12" cy="9" r="2.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 6M20 5v6h-6"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10"/>',
  energy: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
  quality: '<path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>',
  setting: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2 2-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21h-3v-.1a1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1-2-2 .1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3v-3h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2-2 .1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3h3v.1a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1 2 2-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21v3h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 1-1 1.7M12 17h.01"/>',
  logout: '<path d="M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M14 16l4-4-4-4M18 12H8"/>',
  send: '<path d="M21 3 3 10l7 3 3 7zM10 13l11-10"/>',
  doc: '<path d="M6 2h8l5 5v15H6zM14 2v5h5M9 12h7M9 16h7"/>',
  trace: '<path d="M5 3h6v6H5zM13 9h6v6h-6zM5 15h6v6H5zM11 6h2a1 1 0 0 1 1 1v2M11 18h2a1 1 0 0 0 1-1v-2"/>',
  warn: '<path d="M12 3 2 20h20zM12 9v5M12 17h.01"/>',
}

export function icon(name: keyof typeof paths | string, color: string = STROKE, filled = false): string {
  const body = paths[name] || paths.grid
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="${filled ? color : 'none'}" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
  // 使用 encodeURIComponent，兼容小程序环境（无 btoa）
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

/** Tab 图标：未选中深灰、选中主题蓝 */
export function tabIcon(name: string, active: boolean): string {
  return icon(name, active ? '#2563eb' : '#93a3b8', false)
}
