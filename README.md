# 智造脉搏 Mini（SmartPulse Mini）

智能制造运营中枢多端小程序，按 V3 浅色高端视觉稿实现。

- **技术栈**：uni-app CLI + Vue3 + TypeScript + Vite 5 + Pinia
- **设计**：珍珠白底 + 深蓝主色 + 香槟金点缀（单一主题）
- **页面**：登录 / 工作台 / 运行监控 / 业务中心 / AI 助手 / 我的 / 文件上传演示（7 页）

## 一、环境要求

- Node.js 18+ 或 20+（当前环境 v22 验证通过）
- npm
- VSCode / Cursor（无需 HBuilderX）

## 二、启动（VSCode / Cursor）

```bash
cd E:/project/SmartPulse-Mini
npm install

# H5 浏览器预览（固定端口 5188，避免与 5173 冲突）
npm run dev:h5

# 微信小程序：编译后用微信开发者工具导入 dist/dev/mp-weixin
npm run dev:mp-weixin
```

H5 默认地址 `http://localhost:5188`。

## 三、微信开发者工具预览

1. 执行 `npm run dev:mp-weixin`
2. 打开微信开发者工具 → 导入项目
3. 目录选择 `E:/project/SmartPulse-Mini/dist/dev/mp-weixin`
4. AppID 可填测试号（`manifest.json` 中 `mp-weixin.appid` 留空时选「测试号」）

## 四、编辑器插件（见 .vscode/extensions.json）

- Vue - Official（Volar）
- uni-helper（uni-app 代码提示）
- uni-create-view（快速建页）

打开项目时右下角提示「安装推荐插件」点确认即可。TypeScript 已指向工作区版本（见 `.vscode/settings.json`）。

## 五、数据与后端对接

当前为**原型演示模式**：展示类数据直接来自 `src/api/mock.ts`，登录任意账号密码即可进入。

已通过 `src/api/index.ts` 统一封装的接口：登录、工单分页、AI 对话。切换真实后端时：

1. 将 `src/api/index.ts` 中的 `USE_MOCK` 改为 `false`
2. 将 `src/api/request.ts` 中的 `BASE_URL` 改为 NestJS 服务地址
3. 需要真实展示数据时，在 `src/api/index.ts` 补充对应方法，并把页面里的 mock import 换成 `api` 调用

文件上传组件 `FileUploader` 不依赖后端：默认用内置模拟上传器；后端就绪后通过 `uploader` prop 注入同签名函数即可，页面与组件代码无需改动。

## 六、目录结构

```
src/
├── api/          # 请求封装 + mock 数据 + 统一出口
├── components/   # TabBar / PagedList / FileUploader / SvgSpark / TrendChart
├── pages/        # 7 个页面
│   ├── login/       登录
│   ├── workbench/   工作台
│   ├── monitor/     运行监控
│   ├── business/    业务中心
│   ├── ai-chat/     AI 助手
│   ├── mine/        我的
│   └── upload/      文件上传演示
├── store/        # Pinia 用户态
├── utils/        # canvas / file / icon 工具
├── styles.scss   # 全局设计系统（SCSS 变量 + 逐层嵌套）
├── pages.json    # 页面路由
└── manifest.json # 应用配置
```

## 七、开发规范

项目级规范见 `.workbuddy/skills/smartpulse-mini-dev-guide/SKILL.md`。核心要求：SCSS 逐层父子嵌套、不使用 `gap`、间距统一用 margin。

## 八、验证

```bash
npm run type-check
npm run build:h5
npm run build:mp-weixin
```
