import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { CATEGORIES } from '../constants/categories'
import { delay, loadDb, saveDb } from '../mocks/db'
import { getStoredAuth } from '../lib/storage'
import { calcSubtotal, calcTotal } from '../lib/money'
import {
    addDays, currentMonthValue, dayLabel, getPeriodRange, monthLabel, monthRange, todayISO,
} from '../lib/format'

const unwrap = (response) => response.data?.data ?? response.data

const sortExpenses = (list) =>
    [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

function matchesKeyword(expense, keyword) {
    if (!keyword) return true
    const text = [expense.id, expense.merchant, expense.note, ...expense.items.map((item) => item.name)]
    return text.join(' ').toLowerCase().includes(keyword)
}

// Jumlah yang ditampilkan di tabel: total transaksi, atau subtotal kategori bila difilter kategori
function toRow(expense, category) {
    const relevant = category ? expense.items.filter((item) => item.category === category) : expense.items
    return {
        ...expense,
        itemCount: expense.items.length,
        displayAmount: relevant.reduce((total, item) => total + item.subtotal, 0),
    }
}

function sumByCategory(expenses, onlyCategory) {
    const allItems = expenses.flatMap((expense) => expense.items)
    return CATEGORIES.map((category) => ({
        category,
        amount:
            onlyCategory && category !== onlyCategory
                ? 0
                : allItems.filter((item) => item.category === category).reduce((total, item) => total + item.subtotal, 0),
    }))
}

function normalizeItems(items, expenseId) {
    return items.map((item, index) => ({
        id: `${expenseId}-${index + 1}`,
        name: item.name.trim(),
        category: item.category,
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
        subtotal: calcSubtotal(item.quantity, item.unitPrice),
    }))
}

const mock = {
    async list(params = {}) {
        await delay(300)
        const { from, to, category, q, page = 1, pageSize = 5 } = params
        const keyword = (q || '').trim().toLowerCase()

        const matched = sortExpenses(
            loadDb().expenses.filter(
                (e) =>
                    (!from || e.date >= from) &&
                    (!to || e.date <= to) &&
                    (!category || e.items.some((item) => item.category === category)) &&
                    matchesKeyword(e, keyword),
            ),
        )
        const rows = matched.map((e) => toRow(e, category))
        const totalAmount = rows.reduce((total, row) => total + row.displayAmount, 0)
        const totalPages = Math.max(1, Math.ceil(rows.length / pageSize))
        const current = Math.min(page, totalPages)

        return {
            items: rows.slice((current - 1) * pageSize, current * pageSize),
            total: rows.length,
            totalAmount,
            averageAmount: rows.length ? Math.round(totalAmount / rows.length) : 0,
            byCategory: sumByCategory(matched, category),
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
        const id = `EXP-${String(db.counters.expense).padStart(3, '0')}`
        const items = normalizeItems(payload.items, id)
        const auth = getStoredAuth()
        const expense = {
            id,
            date: payload.date,
            merchant: payload.merchant,
            items,
            amount: calcTotal(items),
            note: payload.note || '',
            userId: auth?.user?.id ?? null,
            createdBy: auth?.user?.name ?? 'Admin',
            source: payload.source || 'Input Manual',
            receipt: payload.receipt || null,
            createdAt: Date.now(),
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
        const items = normalizeItems(payload.items, id)
        Object.assign(expense, {
            date: payload.date,
            merchant: payload.merchant,
            items,
            amount: calcTotal(items),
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

    async summary(month = currentMonthValue()) {
        await delay(300)
        const today = todayISO()
        const { expenses } = loadDb()
        const range = monthRange(month)
        const sumRange = (from, to) =>
            expenses.filter((e) => e.date >= from && e.date <= to).reduce((total, e) => total + e.amount, 0)

        const monthExpenses = expenses.filter((e) => e.date >= range.from && e.date <= range.to)
        const refDate = today >= range.from && today <= range.to ? today : range.to
        const chartWeek = getPeriodRange('weekly', refDate)
        const thisWeek = getPeriodRange('weekly', today)

        const chart = Array.from({ length: 7 }, (_, i) => {
            const date = addDays(chartWeek.from, i)
            return { date, label: dayLabel(date), amount: sumRange(date, date) }
        })

        const top = sumByCategory(monthExpenses).reduce(
            (best, c) => (c.amount > best.amount ? c : best),
            { category: null, amount: 0 },
        )

        return {
            month,
            monthLabel: monthLabel(range.from),
            monthTotal: monthExpenses.reduce((total, e) => total + e.amount, 0),
            monthCount: monthExpenses.length,
            todayTotal: sumRange(today, today),
            weekTotal: sumRange(thisWeek.from, thisWeek.to),
            weekRange: chartWeek,
            chart,
            topCategory: top.category ? top : null,
            recent: sortExpenses(expenses)
                .slice(0, 3)
                .map((e) => ({
                    ...toRow(e),
                    isNew: Boolean(e.createdAt) && Date.now() - e.createdAt < 10 * 60 * 1000,
                })),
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
    async summary(month) {
        return unwrap(await api.get('/expenses/summary', { params: { month } }))
    },
}

export const expenseService = USE_MOCK ? mock : real