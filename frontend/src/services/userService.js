import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay, loadDb, publicUser, saveDb } from '../mocks/db'
import { getStoredAuth } from '../lib/storage'

const unwrap = (response) => response.data?.data ?? response.data

const emailTaken = () =>
    Object.assign(new Error('Email sudah digunakan'), { code: 'EMAIL_TAKEN' })

const mock = {
    async list({ q, role, status } = {}) {
        await delay(300)
        const { users } = loadDb()
        const keyword = (q || '').trim().toLowerCase()
        const items = users
            .filter(
                (u) =>
                    (!role || u.role === role) &&
                    (!status || u.status === status) &&
                    (!keyword || `${u.name} ${u.email}`.toLowerCase().includes(keyword)),
            )
            .map(publicUser)
        return { items, total: users.length }
    },

    async get(id) {
        await delay(250)
        const user = loadDb().users.find((u) => u.id === id)
        if (!user) throw new Error('NOT_FOUND')
        return publicUser(user)
    },

    async create(payload) {
        await delay()
        const db = loadDb()
        const email = payload.email.trim()
        if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase())) throw emailTaken()
        db.counters.user += 1
        const user = {
            id: `USR-${String(db.counters.user).padStart(3, '0')}`,
            name: payload.name.trim(),
            email,
            role: payload.role,
            status: payload.status,
            password: payload.password,
        }
        db.users.push(user)
        saveDb(db)
        return publicUser(user)
    },

    async update(id, payload) {
        await delay()
        const db = loadDb()
        const user = db.users.find((u) => u.id === id)
        if (!user) throw new Error('NOT_FOUND')
        const email = payload.email.trim()
        if (db.users.some((u) => u.id !== id && u.email.toLowerCase() === email.toLowerCase())) {
            throw emailTaken()
        }
        user.name = payload.name.trim()
        user.email = email
        user.role = payload.role
        user.status = payload.status
        if (payload.password) user.password = payload.password
        saveDb(db)
        return publicUser(user)
    },

    async remove(id) {
        await delay()
        if (getStoredAuth()?.user?.id === id) {
            throw Object.assign(new Error('Tidak bisa menghapus akun sendiri'), { code: 'SELF_DELETE' })
        }
        const db = loadDb()
        db.users = db.users.filter((u) => u.id !== id)
        saveDb(db)
    },
}

const real = {
    async list(params) {
        return unwrap(await api.get('/users', { params }))
    },
    async get(id) {
        return unwrap(await api.get(`/users/${id}`))
    },
    async create(payload) {
        return unwrap(await api.post('/users', payload))
    },
    async update(id, payload) {
        return unwrap(await api.put(`/users/${id}`, payload))
    },
    async remove(id) {
        await api.delete(`/users/${id}`)
    },
}

export const userService = USE_MOCK ? mock : real