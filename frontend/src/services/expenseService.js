import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { CATEGORIES } from '../constants/categories'
import { delay, loadDb, saveDb } from '../mocks/db'
import { getStoredAuth } from '../lib/storage'
import { addDays, dayLabel, getPeriodRange, monthLabel, todayISO } from '../lib/format'

const unwrap = (response) => response.data?.data ?? response.data

const sortExpenses = (list) =>
    [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

function filterExpenses(list, { from, to, category, q }) {
    const keyword = (q || '').trim().toLowerCase()
    return list.filter(
        (e) =>
            (!from || e.date >= from) &&
            (!to || e.date <= to) &&
            (!category || e.category === category) &&
            (!keyword || [e.id, e.merchant, e.note, e.category].join(' ').toLowerCase().includes(keyword)),
    )
}

const sumAmount = (list) => list.reduce((total, e) => total + e.amount, 0)

const mock = {
    async list(params = {}) {
        await delay(300)
        const { page = 1, pageSize = 5 } = params
        const filtered = sortExpenses(filterExpenses(loadDb().expenses, params))
        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
        const current = Math.min(page, totalPages)
        const byCategory = CATEGORIES.map((category) => ({
            category,
            amount: sumAmount(filtered.filter((e) => e.category === category)),
        })).filter((c) => c.amount > 0)

        return {
            items: filtered.slice((current - 1) * pageSize, current * pageSize),
            total: filtered.length,
            totalAmount: sumAmount(filtered),
            byCategory,
            page: current,
            pageSize,
            totalPages,
        }
    },

    async get(id) {
        await delay(250)
        const expense = loadDb().expenses.find((e) => e.id === id)
        if (!expense) throw new Error('NOT_FOUND')
        return expense
    },

    async create(payload) {
        await delay()
        const db = loadDb()
        db.counters.expense += 1
        const expense = {
            id: `EXP-${String(db.counters.expense).padStart(3, '0')}`,
            date: payload.date,
            merchant: payload.merchant,
            category: payload.category,
            amount: Number(payload.amount),
            note: payload.note || '',
            createdBy: getStoredAuth()?.user?.name ?? 'Admin',
            source: payload.source || 'Input Manual',
            receipt: payload.receipt || null,
        }
        db.expenses.push(expense)
        saveDb(db)
        return expense
    },

    async update(id, payload) {
        await delay()
        const db = loadDb()
        const expense = db.expenses.find((e) => e.id === id)
        if (!expense) throw new Error('NOT_FOUND')
        Object.assign(expense, {
            date: payload.date,
            merchant: payload.merchant,
            category: payload.category,
            amount: Number(payload.amount),
            note: payload.note || '',
            receipt: payload.receipt || null,
        })
        saveDb(db)
        return expense
    },

    async remove(id) {
        await delay()
        const db = loadDb()
        db.expenses = db.expenses.filter((e) => e.id !== id)
        saveDb(db)
    },

    async summary() {
        await delay(300)
        const today = todayISO()
        const { expenses } = loadDb()
        const sumRange = (from, to) =>
            sumAmount(expenses.filter((e) => e.date >= from && e.date <= to))
        const week = getPeriodRange('weekly', today)
        const month = getPeriodRange('monthly', today)

        const last7 = Array.from({ length: 7 }, (_, i) => {
            const date = addDays(today, i - 6)
            return { date, label: dayLabel(date), amount: sumRange(date, date) }
        })

        const monthItems = expenses.filter((e) => e.date >= month.from && e.date <= month.to)
        const top = CATEGORIES.map((category) => ({
            category,
            amount: sumAmount(monthItems.filter((e) => e.category === category)),
        })).reduce((best, c) => (c.amount > best.amount ? c : best), { category: null, amount: 0 })

        return {
            monthLabel: monthLabel(today),
            monthTotal: sumRange(month.from, month.to),
            todayTotal: sumRange(today, today),
            weekTotal: sumRange(week.from, week.to),
            last7,
            topCategory: top.category ? top : null,
            recent: sortExpenses(expenses).slice(0, 3),
        }
    },
}

const real = {
    async list(params) {
        return unwrap(await api.get('/expenses', { params }))
    },
    async get(id) {
        return unwrap(await api.get(`/expenses/${id}`))
    },
    async create(payload) {
        return unwrap(await api.post('/expenses', payload))
    },
    async update(id, payload) {
        return unwrap(await api.put(`/expenses/${id}`, payload))
    },
    async remove(id) {
        await api.delete(`/expenses/${id}`)
    },
    async summary() {
        return unwrap(await api.get('/expenses/summary'))
    },
}

export const expenseService = USE_MOCK ? mock : real