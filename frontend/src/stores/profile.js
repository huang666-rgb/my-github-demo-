import { defineStore } from 'pinia'
import * as api from '../api/profile'

// 个人资料 Store：文字 / 图片 / 技能均读写后端；showDetail 只是本地临时展开状态
export const useProfileStore = defineStore('profile', {
  state: () => ({
    name: '',
    majorClass: '',
    direction: '',
    intro: '',
    motto: '',
    avatarUrl: '/image/头像.jpg',
    photoUrl: '/image/hero.jpg',
    email: '',
    github: '',
    skills: [],
    searchText: '',
    loaded: false
  }),

  getters: {
    techSkills: (state) => state.skills.filter((s) => s.type === 'tech'),
    hobbySkills: (state) => state.skills.filter((s) => s.type === 'hobby'),
    heroTags() {
      return this.techSkills.slice(0, 4).map((s) => s.text)
    },
    filteredTechSkills() {
      const kw = this.searchText
      return this.techSkills.filter(
        (s) => !kw || s.text.includes(kw) || s.detail.includes(kw)
      )
    }
  },

  actions: {
    async fetchProfile() {
      const { profile, skills } = await api.getProfile()
      if (profile) {
        this.name = profile.name || ''
        this.majorClass = profile.majorClass || ''
        this.direction = profile.direction || ''
        this.intro = profile.intro || ''
        this.motto = profile.motto || ''
        this.email = profile.email || ''
        this.github = profile.github || ''
        this.avatarUrl = profile.avatarUrl || this.avatarUrl
        this.photoUrl = profile.photoUrl || this.photoUrl
      }
      this.skills = (skills || []).map((s) => ({
        id: s.id,
        type: s.type,
        text: s.text,
        detail: s.detail || '',
        showDetail: false
      }))
      this.loaded = true
    },

    // 保存文字资料 / 图片（PUT /api/profile 为局部更新，只传需要改的字段）
    async saveProfile(patch = {}) {
      const payload = {
        name: this.name,
        majorClass: this.majorClass,
        direction: this.direction,
        intro: this.intro,
        motto: this.motto,
        email: this.email,
        github: this.github,
        avatarUrl: this.avatarUrl,
        photoUrl: this.photoUrl,
        ...patch
      }
      const { profile } = await api.updateProfile(payload)
      if (profile) {
        this.avatarUrl = profile.avatarUrl || this.avatarUrl
        this.photoUrl = profile.photoUrl || this.photoUrl
      }
    },

    async setAvatar(url) {
      this.avatarUrl = url
      await this.saveProfile({ avatarUrl: url })
    },

    async setPhoto(url) {
      this.photoUrl = url
      await this.saveProfile({ photoUrl: url })
    },

    async addSkill({ type, text, detail }) {
      if (!text || !text.trim()) return
      const created = await api.addSkill({ type, text, detail })
      this.skills.push({
        id: created.id,
        type: created.type,
        text: created.text,
        detail: created.detail || '',
        showDetail: false
      })
    },

    async removeSkill(id) {
      await api.removeSkill(id)
      this.skills = this.skills.filter((s) => String(s.id) !== String(id))
    },

    toggleSkillDetail(item) {
      item.showDetail = !item.showDetail
    }
  }
})
