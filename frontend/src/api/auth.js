import { request } from './http'

export const login = (password) =>
  request('/auth/login', { method: 'POST', body: { password } })

export const changePassword = (oldPassword, newPassword) =>
  request('/auth/password', { method: 'PUT', body: { oldPassword, newPassword } })
