import { request } from './http'

export const listPublished = () => request('/articles?status=published')

export const listAll = () => request('/admin/articles')

export const getArticle = (id) => request('/articles/' + id)

export const createArticle = (data) =>
  request('/articles', { method: 'POST', body: data })

export const updateArticle = (id, data) =>
  request('/articles/' + id, { method: 'PUT', body: data })

export const setArticleStatus = (id, status) =>
  request('/articles/' + id + '/status', { method: 'PATCH', body: { status } })

export const deleteArticle = (id) =>
  request('/articles/' + id, { method: 'DELETE' })
