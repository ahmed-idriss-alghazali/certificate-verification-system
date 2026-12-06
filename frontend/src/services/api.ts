import axios from 'axios'
import type {
  Certificate, User,
  PaginatedResponse, DashboardStats, VerificationResult,
  CreateCertificateForm,
} from '../types'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// ─── Request interceptor: attach JWT ──────────────────────────────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ev_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ─── Response interceptor: handle 401 ────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ev_token')
      localStorage.removeItem('ev_user')
      window.location.href = '/admin'
    }
    return Promise.reject(err)
  }
)

// ─── Auth ─────────────────────────────────────────────────────────────────
export const authApi = {
  login:  (email: string, password: string) =>
    api.post<{ token: string; user: User }>('/auth/login', { email, password }),
  me:     () => api.get<User>('/auth/me'),
}

// ─── Certificates ─────────────────────────────────────────────────────────
export const certificatesApi = {
  list: (params?: Record<string, string | number>) =>
    api.get<PaginatedResponse<Certificate>>('/certificates', { params }),

  get: (certId: string) =>
    api.get<Certificate>(`/certificates/${certId}`),

  create: (data: CreateCertificateForm) =>
    api.post<Certificate>('/certificates', data),

  update: (certId: string, data: Partial<CreateCertificateForm>) =>
    api.patch<Certificate>(`/certificates/${certId}`, data),

  delete: (certId: string) =>
    api.delete(`/certificates/${certId}`),

  getPdfUrl: (certId: string) => `${BASE_URL}/certificates/${certId}/pdf`,
}

// ─── Reports ─────────────────────────────────────────────────────────────
export const reportsApi = {
  statistics: () =>
    api.get<DashboardStats>('/reports/statistics'),

  issued: (params?: Record<string, string>) =>
    api.get('/reports/issued', { params }),
}

// ─── Public Verify ────────────────────────────────────────────────────────
export const verifyApi = {
  verify: (certId: string) =>
    api.get<VerificationResult>(`/verify/${certId}`),
}

export default api
