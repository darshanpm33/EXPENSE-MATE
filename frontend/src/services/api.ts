import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('expensemate-auth')
  if (stored) {
    try {
      const { state } = JSON.parse(stored)
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`
      }
    } catch { /* ignore */ }
  }
  return config
})

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('expensemate-auth')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ---- Auth API ----
export const authApi = {
  sendOtp: async (email: string) => {
    const { data } = await api.post('/api/auth/send-otp', { email })
    return data
  },
  verifyOtp: async (email: string, code: string) => {
    const { data } = await api.post('/api/auth/verify-otp', { email, code })
    return data
  },
}

// ---- AI API ----
export const aiApi = {
  chat: async (message: string, context: Record<string, unknown> = {}) => {
    const { data } = await api.post('/api/ai/chat', { message, context })
    return data
  },
  parseExpense: async (text: string) => {
    const { data } = await api.post('/api/ai/parse-expense', { text })
    return data
  },
  scanReceipt: async (imageBase64: string) => {
    const { data } = await api.post('/api/ai/scan-receipt', { image: imageBase64 })
    return data
  },
  getInsights: async (userId: string, groupId?: string) => {
    const { data } = await api.get('/api/ai/insights', { params: { user_id: userId, group_id: groupId } })
    return data
  },
  predictBudget: async (userId: string) => {
    const { data } = await api.get('/api/ai/predict-budget', { params: { user_id: userId } })
    return data
  },
}

// ---- Groups API ----
export const groupsApi = {
  list: async () => { const { data } = await api.get('/api/groups'); return data },
  get: async (id: string) => { const { data } = await api.get(`/api/groups/${id}`); return data },
  create: async (payload: unknown) => { const { data } = await api.post('/api/groups', payload); return data },
  update: async (id: string, payload: unknown) => { const { data } = await api.put(`/api/groups/${id}`, payload); return data },
  delete: async (id: string) => { const { data } = await api.delete(`/api/groups/${id}`); return data },
  invite: async (id: string, email: string) => { const { data } = await api.post(`/api/groups/${id}/invite`, { email }); return data },
}

// ---- Expenses API ----
export const expensesApi = {
  list: async (groupId?: string) => {
    const { data } = await api.get('/api/expenses', { params: { group_id: groupId } })
    return data
  },
  create: async (payload: unknown) => { const { data } = await api.post('/api/expenses', payload); return data },
  update: async (id: string, payload: unknown) => { const { data } = await api.put(`/api/expenses/${id}`, payload); return data },
  delete: async (id: string) => { const { data } = await api.delete(`/api/expenses/${id}`); return data },
  uploadReceipt: async (expenseId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    const { data } = await api.post(`/api/expenses/${expenseId}/receipt`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },
}

// ---- Settlements API ----
export const settlementsApi = {
  list: async (groupId?: string) => {
    const { data } = await api.get('/api/settlements', { params: { group_id: groupId } })
    return data
  },
  simplify: async (groupId: string) => {
    const { data } = await api.get(`/api/settlements/simplify/${groupId}`)
    return data
  },
  markPaid: async (id: string, method: string) => {
    const { data } = await api.post(`/api/settlements/${id}/pay`, { method })
    return data
  },
}

export default api
