import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay, loadDb, saveDb } from '../mocks/db'

const unwrap = (response) => response.data?.data ?? response.data

const mock = {
    async list() {
        await delay(250)
        const db = loadDb()
        return { items: db.notifications, reminderEnabled: db.settings.reminderEnabled }
    },
    async markAllRead() {
        await delay(200)
        const db = loadDb()
        db.notifications.forEach((item) => {
            item.read = true
        })
        saveDb(db)
    },
    async setReminder(enabled) {
        await delay(200)
        const db = loadDb()
        db.settings.reminderEnabled = enabled
        saveDb(db)
    },
}

const real = {
    async list() {
        const data = unwrap(await api.get('/notifications'))
        return {
            items: Array.isArray(data?.items) ? data.items : [],
            reminderEnabled: Boolean(data?.reminderEnabled),
        }
    },
    async markAllRead() {
        return unwrap(await api.patch('/notifications/read'))
    },
    async setReminder(enabled) {
        return unwrap(await api.patch('/notifications/settings', { reminderEnabled: Boolean(enabled) }))
    },
}

export const notificationService = USE_MOCK ? mock : real