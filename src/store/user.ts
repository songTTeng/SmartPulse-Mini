import { defineStore } from 'pinia'
import { clearToken } from '@/api/request'

/** 用户态：当前原型只用于退出登录，后续有真实用户数据再在此扩展 */
export const useUserStore = defineStore('user', () => {
  function logout() {
    clearToken()
    uni.reLaunch({ url: '/pages/login/login' })
  }

  return { logout }
})
