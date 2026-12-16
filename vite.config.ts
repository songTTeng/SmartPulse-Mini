import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// uni-app CLI 工程标准 vite 配置
// https://uniapp.dcloud.net.cn/quickstart-cli.html
export default defineConfig({
  plugins: [uni()],
  // H5 开发服务固定端口，避免与其他程序默认的 5173 冲突
  server: {
    host: '127.0.0.1',
    port: 5188,
    strictPort: true,
  },
})
