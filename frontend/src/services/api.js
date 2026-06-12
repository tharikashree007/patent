import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('access_token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

api.interceptors.response.use(
  r => r,
  async err => {
    if (err.response?.status === 401) {
      localStorage.clear()
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export const authAPI = {
  register: d => api.post('/auth/register', d),
  login: d => api.post('/auth/login', d),
  me: () => api.get('/auth/me'),
}

export const projectsAPI = {
  upload: formData => api.post('/projects/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  list: () => api.get('/projects'),
}

export const analysisAPI = {
  run: id => api.post(`/analysis/run/${id}`),
}

export const reportsAPI = {
  get: id => api.get(`/reports/${id}`),
  downloadUrl: id => `/api/reports/download/${id}`,
}

export default api
