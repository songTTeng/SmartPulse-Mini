import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getToken, clearToken } from '@/api/request'

export const useUserStore = defineStore('user', () => {
  const token = ref<string>(getToken())
  const name = ref<string>('宋腾')
  const role = ref<string>('生产主管')

  function setTokenValue(value: string) {
    token.value = value
  }

  function logout() {
    clearToken()
    token.value = ''
    uni.reLaunch({ url: '/pages/login/login' })
  }

  return { token, name, role, setTokenValue, logout }
})
