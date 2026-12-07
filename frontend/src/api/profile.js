import { request } from './http'

export const getProfile = () => request('/profile')

export const updateProfile = (data) =>
  request('/profile', { method: 'PUT', body: data })

export const addSkill = (data) =>
  request('/skills', { method: 'POST', body: data })

export const removeSkill = (id) =>
  request('/skills/' + id, { method: 'DELETE' })
