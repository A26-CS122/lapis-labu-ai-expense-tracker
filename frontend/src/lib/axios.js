import axios from 'axios'
import { clearAuth, getStoredAuth } from './storage'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
})

// Sisipkan token login di setiap permintaan
api.interceptors.request.use((config) => {
    const token = getStoredAuth()?.token
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
})

// Token ditolak server: keluar otomatis ke halaman login
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const isLoginRequest = error.config?.url?.includes('/auth/login')
        if (error.response?.status === 401 && !isLoginRequest) {
            clearAuth()
            window.location.assign('/login')
        }
        return Promise.reject(error)
    },
)

export default api