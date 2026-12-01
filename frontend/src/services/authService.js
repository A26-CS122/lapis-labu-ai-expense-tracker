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
        const response = await api.post('/auth/login', { email: email.trim(), password })
        const payload = response.data?.data ?? response.data
        const rawUser = payload.user ?? {}
        return {
            token: payload.token,
            user: {
                id: rawUser.id,
                name: rawUser.nama ?? rawUser.name ?? '',
                email: rawUser.email ?? '',
                role: String(rawUser.role ?? '').toLowerCase(),
                status: String(rawUser.status ?? '').toLowerCase(),
            },
        }
    },
}

export const authService = USE_MOCK ? mock : real