import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay, loadDb, publicUser } from '../mocks/db'

const mock = {
    async login({ email, password }) {
        await delay(600)
        const user = loadDb().users.find(
            (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
        )
        if (!user || user.password !== password) {
            throw Object.assign(new Error('Email atau kata sandi salah'), { code: 'INVALID_CREDENTIALS' })
        }
        if (user.status !== 'aktif') {
            throw Object.assign(new Error('Akun nonaktif'), { code: 'INACTIVE' })
        }
        return { token: `mock-token-${user.id}`, user: publicUser(user) }
    },
}

const real = {
    async login({ email, password }) {
        const response = await api.post('/auth/login', { email, password })
        const payload = response.data?.data ?? response.data
        return {
            token: payload.token,
            user: { ...payload.user, role: String(payload.user.role).toLowerCase() },
        }
    },
}

export const authService = USE_MOCK ? mock : real