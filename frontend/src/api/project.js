import { request } from './http'

export const listProjects = () => request('/projects')

export const getProject = (id) => request('/projects/' + id)
