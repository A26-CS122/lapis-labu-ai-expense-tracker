import axios from 'axios'

// Satu instance Axios untuk seluruh aplikasi.
// Base URL mengikuti standar kontrak API tim: /api/v1/...
const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
})

// Interceptor token login ditambahkan nanti setelah fitur login jadi.

export default api