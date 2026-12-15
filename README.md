# 智造脉搏 Mini（SmartPulse Mini）

智能制造运营中枢多端小程序，按 V3 浅色高端视觉稿实现。

- **技术栈**：uni-app CLI + Vue3 + TypeScript + Vite 5 + Pinia
- **设计**：珍珠白底 + 深蓝主色 + 香槟金点缀（单一主题）
- **页面**：登录 / 工作台 / 运行监控 / 业务中心 / AI 助手 / 我的（6 页）

## 一、环境要求

- Node.js 18+ 或 20+（当前环境 v22 验证通过）
- npm（或自行安装 pnpm）
- VSCode / Cursor（无需 HBuilderX）

## 二、启动（VSCode / Cursor）

```bash
cd E:/project/SmartPulse-Mini
npm install

# H5 浏览器预览（最快）
npm run dev:h5

# 微信小程序：编译后用微信开发者工具导入 dist/dev/mp-weixin
npm run dev:mp-weixin
```

H5 默认地址 `http://localhost:5173`，浏览器打开即可。

## 三、微信开发者工具预览

1. 执行 `npm run dev:mp-weixin`
2. 打开微信开发者工具 → 导入项目
3. 目录选择 `E:/project/SmartPulse-Mini/dist/dev/mp-weixin`
4. AppID 可填测试号（manifest.json 中 `mp-weixin.appid` 留空时选「测试号」）

## 四、编辑器插件（见 .vscode/extensions.json）

- Vue - Official（Volar）
- uni-helper（uni-app 代码提示）
- uni-create-view（快速建页）

打开项目时右下角提示「安装推荐插件」点确认即可。TypeScript 已指向工作区版本（见 `.vscode/settings.json`）。

## 五、数据与后端对接

当前为**原型演示模式**，所有数据来自 `src/api/mock.ts`，登录任意账号密码即可进入。

后端就绪后切换：

1. 打开 `src/api/index.ts`，将 `USE_MOCK` 改为 `false`
2. 修改 `src/api/request.ts` 中的 `BASE_URL` 为 NestJS 服务地址
3. 工作台页 `workbench.vue` 中取消注释 `Promise.all([...])` 一段，改为真实数据填充

已封装的真实接口调用见 `src/api/index.ts`（overview / kpis / devices / alerts / work-orders / agent/chat 等）。

## 六、目录结构

```
src/
├── api/          # 请求封装 + mock 数据 + 统一出口
├── components/   # TabBar / SvgSpark / TrendChart
├── pages/        # 6 个页面
│   ├── login/       登录
│   ├── workbench/   工作台
│   ├── monitor/     运行监控
│   ├── business/    业务中心
│   ├── ai-chat/     AI 助手
│   └── mine/        我的
├── store/        # Pinia 用户态
├── utils/        # 矢量图标工具
├── styles.css    # 全局设计系统（CSS 变量）
├── pages.json    # 页面路由
└── manifest.json # 应用配置
```

## 七、验证状态

- `npm run build:mp-weixin` ✅ 通过
- `npm run build:h5` ✅ 通过
- `npm run type-check` ✅ 通过（TS 无错误）
