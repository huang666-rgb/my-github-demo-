import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, changePassword as apiChangePassword } from '../api/auth'
import { getToken, setToken } from '../api/http'

// 身份认证 Store：登录态来自后端签发的 token（存 sessionStorage）
export const useAuthStore = defineStore('auth', () => {
  const token = ref(getToken())

  const isAuthed = computed(() => !!token.value)
  const isAuthenticated = computed(() => !!token.value)

  // 登录：密码交给后端校验，成功则保存 token
  const login = async (password) => {
    try {
      const data = await apiLogin(password)
      token.value = data.token
      setToken(data.token)
      return true
    } catch {
      return false
    }
  }

  const logout = () => {
    token.value = ''
    setToken('')
  }

  // 修改密码：前端做基本校验，真正校验旧密码在后端
  const changePassword = async (oldInput, newInput, confirmInput) => {
    if (!newInput || newInput.length < 6) return { ok: false, msg: '新密码至少 6 位' }
    if (newInput !== confirmInput) return { ok: false, msg: '两次输入的新密码不一致' }
    try {
      await apiChangePassword(oldInput, newInput)
      return { ok: true, msg: '密码修改成功，下次登录请使用新密码' }
    } catch (e) {
      return { ok: false, msg: e.message || '密码修改失败' }
    }
  }

  return {
    token,
    isAuthed,
    isAuthenticated,
    login,
    logout,
    changePassword
  }
})
