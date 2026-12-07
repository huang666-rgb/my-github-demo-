import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as api from '../api/article'

// 文章 Store：数据统一来自后端 API
// status: 'published'（文章列表可见）/ 'draft'（仅管理页草稿箱）
export const useArticleStore = defineStore('article', () => {
  const articles = ref([])
  const loading = ref(false)

  const published = computed(() => articles.value.filter((a) => a.status === 'published'))
  const drafts = computed(() => articles.value.filter((a) => a.status === 'draft'))

  const replaceItem = (item) => {
    const idx = articles.value.findIndex((a) => String(a.id) === String(item.id))
    if (idx >= 0) articles.value[idx] = item
    else articles.value.unshift(item)
  }

  // admin=true 拉全部（含草稿），否则只拉已发布
  const fetchArticles = async ({ admin = false } = {}) => {
    loading.value = true
    try {
      articles.value = admin ? await api.listAll() : await api.listPublished()
    } finally {
      loading.value = false
    }
  }

  // 新建：draft=true 存草稿，false 直接发布；返回新 id
  const createArticle = async (data, { draft = false } = {}) => {
    const item = await api.createArticle({ ...data, draft })
    articles.value.unshift(item)
    return item.id
  }

  const updateArticle = async (id, data) => {
    const item = await api.updateArticle(id, data)
    replaceItem(item)
    return true
  }

  const publishDraft = async (id) => {
    replaceItem(await api.setArticleStatus(id, 'published'))
    return true
  }

  const unpublish = async (id) => {
    replaceItem(await api.setArticleStatus(id, 'draft'))
    return true
  }

  const removeArticle = async (id) => {
    await api.deleteArticle(id)
    articles.value = articles.value.filter((a) => String(a.id) !== String(id))
  }

  const getById = (id) => articles.value.find((a) => String(a.id) === String(id))

  return {
    articles,
    loading,
    published,
    drafts,
    fetchArticles,
    createArticle,
    updateArticle,
    publishDraft,
    unpublish,
    removeArticle,
    getById
  }
})
