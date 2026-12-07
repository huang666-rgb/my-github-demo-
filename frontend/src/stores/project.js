import { defineStore } from 'pinia'
import * as api from '../api/project'

// 作品集 Store：项目列表来自后端，心情 emoji 仍是纯前端交互
export const useProjectStore = defineStore('project', {
  state: () => ({
    projects: [],
    moodEmojis: ['😉', '😄', '🥰', '😎', '🤩', '👀', '✨'],
    moodIndex: 0
  }),

  getters: {
    count: (state) => state.projects.length,
    currentMood: (state) => state.moodEmojis[state.moodIndex] || '✨',
    getById: (state) => (id) =>
      state.projects.find((p) => String(p.id) === String(id))
  },

  actions: {
    async fetchProjects() {
      this.projects = await api.listProjects()
    },
    cycleMood() {
      this.moodIndex = (this.moodIndex + 1) % this.moodEmojis.length
    }
  }
})
