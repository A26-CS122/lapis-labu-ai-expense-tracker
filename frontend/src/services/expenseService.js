import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { CATEGORIES } from '../constants/categories'
import { delay, loadDb, saveDb } from '../mocks/db'
import { getStoredAuth } from '../lib/storage'
import { calcSubtotal, calcTotal } from '../lib/money'
import {
    addDays,
    currentMonthValue,
    dayLabel,
    getPeriodRange,
    monthLabel,
    monthRange,
    todayISO,
} from '../lib/format'

const unwrap = (response) => response.data?.data ?? response.data

const CATEGORY_ID_BY_BE = {
    'Bahan Baku': 'KAT-001',
    Kemasan: 'KAT-002',
    Operasional: 'KAT-003',
    Lainnya: 'KAT-004',
}

const CATEGORY_ID_BY_FE = {
    'Bahan baku': 'KAT-001',
    'bahan baku': 'KAT-001',
    Kemasan: 'KAT-002',
    kemasan: 'KAT-002',
    Operasional: 'KAT-003',
    operasional: 'KAT-003',
    Lainnya: 'KAT-004',
    lainnya: 'KAT-004',
}

const BE_TO_FE_CATEGORY = {
    'Bahan Baku': 'Bahan baku',
    Kemasan: 'Kemasan',
    Operasional: 'Operasional',
    Lainnya: 'Lainnya',
}

const SAFE_LAMPIRAN_REGEX = /^[A-Za-z0-9._-]{1,200}$/

function sanitizeLampiran(value) {
    if (!value || typeof value !== 'string') return null
    const trimmed = value.trim()
    return SAFE_LAMPIRAN_REGEX.test(trimmed) ? trimmed : null
}

function toFeCategoryName(name) {
    if (!name) return 'Lainnya'
    return BE_TO_FE_CATEGORY[name] ?? name
}

function toCategoryId(categoryOrId) {
    if (!categoryOrId) return 'KAT-004'
    if (String(categoryOrId).startsWith('KAT-')) return categoryOrId
    return CATEGORY_ID_BY_FE[categoryOrId] ?? CATEGORY_ID_BY_BE[categoryOrId] ?? 'KAT-004'
}

let cachedCategoryMap = null
async function resolveCategoryId(categoryInput) {
    if (!categoryInput) return 'KAT-004'
    if (String(categoryInput).startsWith('KAT-')) return categoryInput
    if (!cachedCategoryMap) {
        try {
            const res = await api.get('/categories')
            const list = unwrap(res)
            if (Array.isArray(list)) {
                cachedCategoryMap = Object.fromEntries(
                    list.map((c) => [String(c.nama ?? c.name ?? '').toLowerCase(), c.id]),
                )
            }
        } catch {
            cachedCategoryMap = null
        }
    }
    const key = String(categoryInput).toLowerCase()
    return cachedCategoryMap?.[key] ?? toCategoryId(categoryInput)
}

async function uploadReceiptFile(file) {
    if (!file) return null
    const formData = new FormData()
    formData.append('receipt', file)
    const res = await api.post('/expenses/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    })
    const payload = unwrap(res)
    return sanitizeLampiran(payload?.lampiran ?? null)
}

async function buildExpenseBody(payload) {
    let lampiran = sanitizeLampiran(payload.lampiran ?? null)

    if (payload.receiptFile) {
        lampiran = await uploadReceiptFile(payload.receiptFile)
    } else if (!lampiran) {
        if (payload.receipt && typeof payload.receipt === 'object') {
            lampiran = sanitizeLampiran(payload.receipt.name) ?? lampiran
        } else if (typeof payload.receipt === 'string') {
            lampiran = sanitizeLampiran(payload.receipt) ?? lampiran
        }
    }

    const rawItems =
        Array.isArray(payload.items) && payload.items.length > 0
            ? payload.items
            : [
                {
                    name: payload.merchant?.trim() || 'Pengeluaran',
                    category: payload.category || 'Lainnya',
                    quantity: 1,
                    unitPrice: Number(payload.amount) || 1,
                },
            ]

    const items = await Promise.all(
        rawItems.map(async (item) => {
            const qty = Number(item.quantity ?? item.jumlah ?? 1)
            const price = Math.round(Number(item.unitPrice ?? item.harga_satuan ?? 0))
            return {
                nama_barang: String(item.name ?? item.nama_barang ?? '').trim(),
                harga_satuan: price > 0 ? price : 1,
                jumlah: qty > 0 ? Number(qty.toFixed(2)) : 1,
                kategori_id: await resolveCategoryId(item.category_id ?? item.category ?? item.kategori),
            }
        }),
    )

    return {
        tanggal: payload.date ?? payload.tanggal,
        nama_toko: String(payload.merchant ?? payload.nama_toko ?? ''),
        catatan: String(payload.note ?? payload.catatan ?? ''),
        lampiran,
        items,
    }
}

function mapDetailResponse(raw) {
    const d = raw?.data ?? raw ?? {}
    const mappedItems = (d.items ?? []).map((item, idx) => {
        const categoryFe = toFeCategoryName(item.kategori ?? item.category)
        const quantity = Number(item.jumlah ?? item.quantity ?? 1)
        const unitPrice = Number(item.harga_satuan ?? item.unitPrice ?? 0)
        const subtotal = Number(item.subtotal ?? calcSubtotal(quantity, unitPrice))
        return {
            id: item.id ?? `item-${idx}`,
            name: item.nama_barang ?? item.name ?? '',
            category: categoryFe,
            categoryId: item.kategori_id ?? toCategoryId(categoryFe),
            quantity,
            unitPrice,
            subtotal,
        }
    })

    const topItem = [...mappedItems].sort((a, b) => b.subtotal - a.subtotal)[0]
    const receipt = d.lampiran_info
        ? { name: d.lampiran_info.nama, size: d.lampiran_info.ukuran_byte, format: d.lampiran_info.format }
        : d.lampiran
            ? { name: d.lampiran, size: 0 }
            : null

    return {
        id: d.id,
        date: d.tanggal ?? d.date ?? '',
        merchant: d.nama_toko ?? d.merchant ?? '',
        note: d.catatan ?? d.note ?? '',
        amount: Number(d.total ?? d.amount ?? calcTotal(mappedItems)),
        createdBy: d.dibuat_oleh?.nama ?? d.createdBy ?? '',
        createdById: d.dibuat_oleh?.id ?? null,
        category: topItem?.category ?? '',
        receipt,
        items: mappedItems,
    }
}

const sortExpenses = (list) =>
    [...list].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))

function matchesKeyword(expense, keyword) {
    if (!keyword) return true
    const text = [expense.id, expense.merchant, expense.note, ...expense.items.map((item) => item.name)]
    return text.join(' ').toLowerCase().includes(keyword)
}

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
                : allItems
                    .filter((item) => item.category === category)
                    .reduce((total, item) => total + item.subtotal, 0),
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
            expenses
                .filter((e) => e.date >= from && e.date <= to)
                .reduce((total, e) => total + e.amount, 0)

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
    async list(params = {}) {
        const query = {}
        if (params.from) query.dari = params.from
        if (params.to) query.sampai = params.to
        if (params.q) query.search = params.q
        if (params.year) query.tahun = params.year
        if (params.month) query.bulan = params.month
        if (params.week) query.minggu = params.week
        if (params.day) query.hari = params.day
        if (params.category) query.kategori_id = await resolveCategoryId(params.category)
        if (params.kategori_id) query.kategori_id = params.kategori_id
        if (params.page) query.page = params.page
        if (params.pageSize) query.limit = params.pageSize
        if (params.urut) query.urut = params.urut

        const res = await api.get('/expenses', { params: query })
        const body = res.data ?? {}
        const rows = Array.isArray(body.data) ? body.data : []
        const pagination = body.pagination ?? {}
        const ringkasan = body.ringkasan ?? {}
        const rekap = Array.isArray(body.rekap_kategori) ? body.rekap_kategori : []

        const items = rows.map((row) => ({
            id: row.id,
            date: row.tanggal,
            merchant: row.nama_toko,
            amount: Number(row.total ?? 0),
            displayAmount: Number(row.total ?? 0),
            itemCount: Number(row.jumlah_barang ?? 0),
            createdBy: row.dibuat_oleh?.nama ?? '',
            createdById: row.dibuat_oleh?.id ?? null,
            category: Array.isArray(row.kategori) ? row.kategori.map(toFeCategoryName) : [],
        }))

        const total = Number(pagination.total_data ?? items.length)
        const totalAmount = Number(ringkasan.total ?? 0)
        const totalTransactions = Number(ringkasan.jumlah_transaksi ?? total)

        return {
            items,
            total,
            totalAmount,
            totalTransactions,
            averageAmount: totalTransactions ? Math.round(totalAmount / totalTransactions) : 0,
            byCategory: rekap.map((c) => ({
                category: toFeCategoryName(c.kategori),
                categoryId: c.kategori_id,
                amount: Number(c.total ?? 0),
            })),
            page: Number(pagination.page ?? 1),
            pageSize: Number(pagination.limit ?? params.pageSize ?? 10),
            totalPages: Number(pagination.total_page ?? 1),
        }
    },

    async get(id) {
        const res = await api.get(`/expenses/${id}`)
        return mapDetailResponse(res.data)
    },

    async create(payload) {
        const body = await buildExpenseBody(payload)
        const res = await api.post('/expenses', body)
        return mapDetailResponse(res.data)
    },

    async update(id, payload) {
        const body = await buildExpenseBody(payload)
        const res = await api.put(`/expenses/${id}`, body)
        return mapDetailResponse(res.data)
    },

    async remove(id) {
        await api.delete(`/expenses/${id}`)
    },

    async summary(month) {
        const res = await api.get('/expenses/summary', { params: month ? { month } : {} })
        const d = unwrap(res) ?? {}
        const periode = d.periode ?? {}
        const total = d.total ?? {}
        const grafik = Array.isArray(d.grafik_7_hari) ? d.grafik_7_hari : []
        const top = d.kategori_teratas
        const terbaru = Array.isArray(d.terbaru) ? d.terbaru : []

        return {
            month: month || currentMonthValue(),
            monthLabel: periode.bulan_label ?? '',
            monthTotal: Number(total.bulan_ini ?? 0),
            monthCount: terbaru.length,
            todayTotal: Number(total.hari_ini ?? 0),
            weekTotal: Number(total.minggu_ini ?? 0),
            weekRange: {
                from: periode.minggu_dari ?? todayISO(),
                to: periode.minggu_sampai ?? todayISO(),
            },
            chart: grafik.map((g) => ({
                date: g.tanggal,
                label: g.hari,
                amount: Number(g.total ?? 0),
            })),
            topCategory: top
                ? {
                    category: toFeCategoryName(top.kategori),
                    categoryId: top.kategori_id,
                    amount: Number(top.total ?? 0),
                }
                : null,
            recent: terbaru.map((r) => ({
                id: r.id,
                date: r.tanggal,
                merchant: r.nama_toko,
                amount: Number(r.total ?? 0),
                itemCount: Number(r.jumlah_barang ?? 0),
                createdBy: r.dibuat_oleh?.nama ?? '',
                isNew: false,
            })),
        }
    },
}

export const expenseService = USE_MOCK ? mock : real