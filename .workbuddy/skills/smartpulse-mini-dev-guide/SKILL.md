---
name: smartpulse-mini-dev-guide
description: SmartPulse-Mini（E:/project/SmartPulse-Mini，uni-app CLI + Vue3 + TS + Vite）开发规范。编写或修改该工程的页面、组件、样式时必须使用本规范：SCSS 逐层父子嵌套、不用 gap、统一 margin 间距与固定 tabbar 占位。
agent_created: true
---

# SmartPulse-Mini 开发规范

## 用途

在 `E:/project/SmartPulse-Mini` 中新增或修改页面、组件、样式时，保持 CSS 组织方式一致。**本规范只适用于 SmartPulse-Mini 多端小程序工程**；Web 大屏工程（SmartPulse.git）有自己的布局规范，不要互相套用。

## CSS / SCSS 强制规范（最高优先级）

### 1. 一律使用 SCSS，样式必须逐层嵌套

- 所有 `<style>` 必须写 `lang="scss"`；全局样式只放 `src/styles.scss`。
- 选择器组织必须是 **`.a { .b { .c { ... } } }` 的父子层级**，不允许把同一模块的子元素平级写成多个顶层选择器。
- 页面样式统一包在页面根类下（通常是 `.page`，登录页是 `.login-page`）。
- 组件样式统一包在组件根类下（如 `.uploader`、`.paged-list`、`.tabbar`）。
- 真实 DOM 子元素：在外层块内直接写完整子元素类，例如：

  ```scss
  .page {
    .nav {
      .nav__act {
        .nav-icon { width: 38rpx; height: 38rpx; }
      }
    }
  }
  ```

- 同一元素上的状态修饰类用 `&--mod`，不要写成子元素：

  ```scss
  .tag {
    &--green { color: var(--green); }
  }
  ```

- 不允许用 `&__` 拼接子元素选择器；子元素一律以上面的完整类名嵌套写法处理。
- 通配符 `*` 选择器在 WXSS 中不可靠，相邻间距用明确类名的兄弟选择器（如 `.op + .op::before`）。

### 2. 绝对不使用 `gap`

- 部分旧版 iOS WebView 对 flex/grid `gap` 支持不佳，会直接失效。
- 所有间距用 `margin` / `margin-left` / `margin-top` / 负 margin 实现。
- 栅格间距写法：容器负 margin 抵消子项外边距，例如 `margin: -10rpx` + 子项 `margin: 10rpx`。
- 源码可以保留“原 gap:xx —— 由 xxx 承担”的注释说明改动原因，但不能出现真实的 `gap:` 声明。

### 3. 统一布局与变量

- 除首页外，页面根容器必须带 `page--fixed`，顶部导航栏/输入区放在 `scroll-view` 外，不随内容滚动。
- 底部 TabBar 高度只从 `--tabbar-h` / `--tabbar-total` 读取，组件与列表占位共用同一变量，不写死数值。
- 列表统一用 `PagedList` 组件；列表项高度不写死，根节点 `flex:1` + `min-height:0`，滚动区末尾用 `bottomSpace` 避开 TabBar。
- 文件上传统一用 `FileUploader` 组件；后端未就绪时由调用方注入 `uploader`，不在组件内写死接口。

## 新增页面 / 组件检查清单

1. `<style lang="scss" scoped>` 是否包在页面/组件根类里，且层层嵌套、无平级子选择器？
2. 是否完全没有 `gap:` 声明，间距是否都由 margin 承担？
3. 非首页是否使用 `page--fixed`，顶部是否固定在滚动区外？
4. 涉及底部列表/悬浮按钮时是否使用 `--tabbar-total` 或避开 TabBar 高度？
5. 执行验证命令是否全部通过。

## 验证命令

```bash
npm --prefix "E:/project/SmartPulse-Mini" run type-check
npm --prefix "E:/project/SmartPulse-Mini" run build:h5
npm --prefix "E:/project/SmartPulse-Mini" run build:mp-weixin
```

验证只做构建 + DOM / 逻辑检查，不生成截图。`dist/build/h5/assets` 下的哈希文件是构建产物，不手工修改；要清理时删除整个 `dist` 后重新构建即可。
