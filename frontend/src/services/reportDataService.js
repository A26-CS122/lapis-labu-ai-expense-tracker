// ============================================================================
// reportDataService.js  (v2)
// Sumber data halaman Laporan:
//   1) UTAMA   : backend kamu  GET /expenses  (lewat expenseService, pakai token login)
//                -> filter periode/kategori/pencarian/halaman dikerjakan server
//   2) CADANGAN: fetchTransaksi() (FastAPI /transaksi atau Supabase publishable key)
//                -> filter dikerjakan di browser
// Bentuk hasil sama persis dengan yang dibaca ReportsPage:
//   { items, total, totalAmount, averageAmount, byCategory, page, totalPages, pageSize }
// Semua kegagalan ditulis jelas di DevTools (F12) -> tab Console, berawalan [Laporan].
// ============================================================================
import { expenseService } from './expenseService'
import { fetchTransaksi } from '../lib/transaksiApi'
import { CATEGORIES } from '../constants/categories'

const CACHE_TTL_MS = 15_000

let cacheRows = null
let cacheAt = 0
let inflight = null

function jelaskanError(err) {
    const status = err?.response?.status
    const pesanServer = err?.response?.data?.message
    const url = err?.config ? `${err.config.baseURL ?? ''}${err.config.url ?? ''}` : ''
    if (status) return `HTTP ${status}${pesanServer ? ` - ${pesanServer}` : ''}${url ? ` (${url})` : ''}`
    if (err?.code === 'ERR_NETWORK') return `Tidak bisa menghubungi server (kemungkinan CORS / server mati)${url ? ` (${url})` : ''}`
    return err?.message || String(err)
}

// ---------------------------------------------------------------------------
// Jalur CADANGAN: data mentah per baris barang, difilter di browser
// ---------------------------------------------------------------------------
async function getRows() {
    const fresh = cacheRows && Date.now() - cacheAt < CACHE_TTL_MS
    if (fresh) return cacheRows
    if (inflight) return inflight

    inflight = fetchTransaksi()
        .then((rows) => {
            cacheRows = rows
            cacheAt = Date.now()
            console.info(`[Laporan] Cadangan: ${rows.length} baris transaksi dimuat`)
            return rows
        })
        .catch((err) => {
            console.error('[Laporan] Cadangan gagal:', jelaskanError(err))
            throw err
        })
        .finally(() => {
            inflight = null
        })
    return inflight
}

function norm(text) {
    return String(text ?? '').trim().toLowerCase()
}

function inRange(isoDate, from, to) {
    if (from && isoDate < from) return false
    if (to && isoDate > to) return false
    return true
}

function samaKategori(a, b) {
    // "Bahan baku" (frontend) == "Bahan Baku" (database)
    return norm(a) === norm(b)
}

function groupPerNota(lines) {
    const map = new Map()
    for (const line of lines) {
        const key = line.idPengeluaran ?? `${line.tanggal}|${line.namaToko}`
        let nota = map.get(key)
        if (!nota) {
            nota = {
                id: line.idPengeluaran ?? key,
                date: line.tanggal,
                merchant: line.namaToko,
                itemCount: 0,
                amount: 0,
                displayAmount: 0,
                createdBy: 'Admin',
                category: [],
            }
            map.set(key, nota)
        }
        nota.itemCount += 1
        nota.amount += line.total
        nota.displayAmount = nota.amount
        if (!nota.category.includes(line.kategori)) nota.category.push(line.kategori)
    }
    return [...map.values()].sort((a, b) => {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1
        return (Number(b.id) || 0) - (Number(a.id) || 0)
    })
}

function rekapKategori(lines) {
    return CATEGORIES.map((category) => ({
        category,
        amount: lines.filter((l) => samaKategori(l.kategori, category)).reduce((t, l) => t + l.total, 0),
    }))
}

async function listCadangan({ from, to, category = '', q = '', page = 1, pageSize = 5 }) {
    const rows = await getRows()
    const byPeriod = rows.filter((r) => inRange(r.tanggal, from, to))
    const byCategory = category ? byPeriod.filter((r) => samaKategori(r.kategori, category)) : byPeriod
    const keyword = norm(q)
    const filtered = keyword
        ? byCategory.filter(
            (r) => norm(r.namaBarang).includes(keyword) || norm(r.namaToko).includes(keyword) || norm(r.kategori).includes(keyword),
        )
        : byCategory

    const notas = groupPerNota(filtered)
    const total = notas.length
    const totalAmount = notas.reduce((s, n) => s + n.amount, 0)
    const totalPages = Math.max(1, Math.ceil(total / pageSize))
    const safePage = Math.min(Math.max(1, page), totalPages)
    const start = (safePage - 1) * pageSize

    return {
        items: notas.slice(start, start + pageSize),
        total,
        totalAmount,
        averageAmount: total ? Math.round(totalAmount / total) : 0,
        byCategory: rekapKategori(byPeriod),
        page: safePage,
        totalPages,
        pageSize,
    }
}

// ---------------------------------------------------------------------------
// Service yang dipakai ReportsPage
// ---------------------------------------------------------------------------
let pakaiCadangan = false // jadi true kalau /expenses terbukti gagal, supaya tidak coba berulang

export const reportDataService = {
    async list(params = {}) {
        if (!pakaiCadangan) {
            try {
                const hasil = await expenseService.list(params)
                console.info(`[Laporan] Backend /expenses: ${hasil.total} transaksi pada ${params.from} s/d ${params.to}`)
                return hasil
            } catch (err) {
                if (err?.response?.status === 401) throw err // sesi login habis -> biarkan diarahkan ke login
                console.error('[Laporan] Backend /expenses gagal:', jelaskanError(err))
                pakaiCadangan = true
            }
        }
        try {
            return await listCadangan(params)
        } catch (err) {
            console.error('[Laporan] Semua sumber data gagal. Kirim screenshot Console ini.')
            throw err
        }
    },

    /** Tanggal transaksi terakhir (YYYY-MM-DD) untuk default periode, atau null */
    async latestDate() {
        if (!pakaiCadangan) {
            try {
                const hasil = await expenseService.list({ page: 1, pageSize: 1 })
                const tgl = hasil?.items?.[0]?.date
                if (tgl) return String(tgl).slice(0, 10)
            } catch (err) {
                if (err?.response?.status === 401) return null
                console.error('[Laporan] Gagal membaca tanggal terakhir dari /expenses:', jelaskanError(err))
            }
        }
        try {
            const rows = await getRows()
            return rows.length ? rows[0].tanggal : null
        } catch {
            return null
        }
    },

    /** Panggil setelah tambah/ubah/hapus data */
    invalidate() {
        cacheRows = null
        cacheAt = 0
    },
}