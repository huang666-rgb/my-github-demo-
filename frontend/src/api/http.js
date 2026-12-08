// 统一 HTTP 封装：
// - 开发环境走 Vite proxy 的 /api
// - 生产环境优先用环境变量 VITE_API_BASE_URL，未配置时回退到 Railway 后端地址
const RAILWAY_FALLBACK = 'https://my-github-demo-production.up.railway.app/api'
const BASE = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? '/api' : RAILWAY_FALLBACK)

export const getToken = () => sessionStorage.getItem('token') || ''

export const setToken = (token) => {
  if (token) sessionStorage.setItem('token', token)
  else sessionStorage.removeItem('token')
}

/**
 * 发起请求并解包 { code, message, data }
 * 401 时清除 token 并跳到认证页
 */
export async function request(path, { method = 'GET', body } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers.Authorization = 'Bearer ' + token

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  })

  if (res.status === 401) {
    setToken('')
    if (!window.location.pathname.startsWith('/auth')) window.location.assign('/auth')
    throw new Error('登录已过期，请重新认证')
  }

  let json = null
  try {
    json = await res.json()
  } catch {
    // 空响应体时忽略
  }
  if (!res.ok || (json && json.code >= 400)) {
    throw new Error((json && json.message) || `请求失败（${res.status}）`)
  }
  return json ? json.data : null
}

export { BASE }
