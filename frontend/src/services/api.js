/**
 * API Service Layer
 * Centralized axios instance with interceptors for JWT + refresh token
 */

import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// ── Request interceptor: attach access token ──────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor: auto-refresh on 401 ─────────────────────────
let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)))
  failedQueue = []
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && error.response?.data?.code === 'TOKEN_EXPIRED' && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => { original.headers.Authorization = `Bearer ${token}`; return api(original) })
          .catch((err) => Promise.reject(err))
      }
      original._retry = true
      isRefreshing = true
      try {
        const { data } = await api.post('/auth/refresh')
        const newToken = data.data.accessToken
        localStorage.setItem('accessToken', newToken)
        api.defaults.headers.common.Authorization = `Bearer ${newToken}`
        processQueue(null, newToken)
        return api(original)
      } catch (refreshError) {
        processQueue(refreshError, null)
        localStorage.removeItem('accessToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      } finally {
        isRefreshing = false
      }
    }
    return Promise.reject(error)
  }
)

// ── Auth ──────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  refresh: () => api.post('/auth/refresh'),
  getMe: () => api.get('/auth/me'),
}

// ── Vendor ────────────────────────────────────────────────────────────
export const vendorAPI = {
  getMyProfile: () => api.get('/vendors/me'),
  createProfile: (data) => api.post('/vendors/me', data),
  updateProfile: (data) => api.put('/vendors/me', data),
  toggleAvailability: () => api.patch('/vendors/me/availability'),
  getAllVendors: (params) => api.get('/vendors', { params }),
  getRecommendations: (params) => api.get('/vendors/recommendations', { params }),
}

// ── Inquiries ─────────────────────────────────────────────────────────
export const inquiryAPI = {
  getAll: (params) => api.get('/inquiries', { params }),
  getOne: (id) => api.get(`/inquiries/${id}`),
  create: (vendorId, data) => api.post(`/inquiries/vendor/${vendorId}`, data),
  updateStatus: (id, data) => api.patch(`/inquiries/${id}/status`, data),
  updateNotes: (id, notes) => api.patch(`/inquiries/${id}/notes`, { notes }),
  delete: (id) => api.delete(`/inquiries/${id}`),
}

// ── Analytics ─────────────────────────────────────────────────────────
export const analyticsAPI = {
  getStats: () => api.get('/analytics/stats'),
  getMonthly: (year) => api.get('/analytics/monthly', { params: { year } }),
  getStatusBreakdown: () => api.get('/analytics/status-breakdown'),
  getRecentActivity: () => api.get('/analytics/recent-activity'),
}

// ── Notifications ─────────────────────────────────────────────────────
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
}

// ── Activity ──────────────────────────────────────────────────────────
export const activityAPI = {
  getLogs: () => api.get('/activity'),
}

export default api
