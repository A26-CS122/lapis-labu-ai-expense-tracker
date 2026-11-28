import { addDays, todayISO } from '../lib/format'

// v2: pengeluaran punya rincian barang (items).
// Versi dinaikkan supaya data lama (v1, tanpa items) tidak terpakai lagi.
const DB_KEY = 'lapislabu_mock_db_v2'

/*
  Pemetaan ke tabel database (dipakai saat API asli siap):
  expense.date        -> pengeluaran.tanggal_nota
  expense.merchant    -> pengeluaran.nama_toko
  expense.note        -> pengeluaran.catatan
  expense.receipt     -> pengeluaran.lampiran
  expense.amount      -> pengeluaran.total_harga (= jumlah semua subtotal)
  expense.userId      -> pengeluaran.id_user
  item.name           -> produk.nama_barang
  item.quantity       -> produk.jumlah_barang
  item.unitPrice      -> produk.satuan_harga
  item.subtotal       -> produk.subtotal (= quantity x unitPrice)
  item.category       -> produk.id_kategori (tabel kategori_barang)
*/

// Subtotal satu barang
export function calcSubtotal(quantity, unitPrice) {
    return Math.round(Number(quantity) * Number(unitPrice))
}

// Total harga = jumlah semua subtotal.
// Kategori utama = kategori dengan subtotal terbesar (dipakai sementara oleh layar yang belum membaca items).
export function summarizeItems(items) {
    const amount = items.reduce((total, item) => total + item.subtotal, 0)
    const perCategory = {}
    for (const item of items) {
        perCategory[item.category] = (perCategory[item.category] ?? 0) + item.subtotal
    }
    const top = Object.entries(perCategory).sort((a, b) => b[1] - a[1])[0]
    return { amount, category: top ? top[0] : '' }
}

const SEED_TEMPLATES = [
    {
        merchant: 'Toko Bahan Kue',
        supplierType: 'Pemasok Tetap',
        note: 'Pembelian labu dan tepung',
        items: [
            { name: 'Labu Kuning (5 kg)', category: 'Bahan baku', quantity: 5, unitPrice: 15000 },
            { name: 'Tepung Terigu (10 kg)', category: 'Bahan baku', quantity: 10, unitPrice: 11000 },
        ],
    },
    {
        merchant: 'Toko Kemasan Jaya',
        supplierType: 'Pemasok Tetap',
        note: 'Kotak hampers ukuran sedang',
        items: [
            { name: 'Kotak Hampers Sedang', category: 'Kemasan', quantity: 20, unitPrice: 9000 },
            { name: 'Pita Satin', category: 'Kemasan', quantity: 10, unitPrice: 6000 },
        ],
    },
    {
        merchant: 'Pasar Segiri',
        supplierType: 'Pasar',
        note: 'Gula dan telur',
        items: [
            { name: 'Gula Pasir (kg)', category: 'Bahan baku', quantity: 10, unitPrice: 16500 },
            { name: 'Telur Ayam (kg)', category: 'Bahan baku', quantity: 10, unitPrice: 15000 },
        ],
    },
    {
        merchant: 'Agen Gas Samarinda',
        supplierType: 'Pemasok Tetap',
        note: 'Gas elpiji 12 kg',
        items: [{ name: 'Gas Elpiji 12 kg', category: 'Operasional', quantity: 1, unitPrice: 210000 }],
    },
    {
        merchant: 'Toko Plastik Mandiri',
        supplierType: 'Toko Retail',
        note: 'Plastik dan label',
        items: [
            { name: 'Plastik Pembungkus', category: 'Kemasan', quantity: 5, unitPrice: 11000 },
            { name: 'Stiker Label', category: 'Kemasan', quantity: 4, unitPrice: 10000 },
        ],
    },
    {
        merchant: 'Toko Bahan Kue',
        supplierType: 'Pemasok Tetap',
        note: 'Margarin dan susu',
        items: [
            { name: 'Margarin (kg)', category: 'Bahan baku', quantity: 5, unitPrice: 35000 },
            { name: 'Susu Cair (liter)', category: 'Bahan baku', quantity: 5, unitPrice: 20000 },
        ],
    },
    {
        merchant: 'Minimarket',
        supplierType: 'Toko Retail',
        note: 'Perlengkapan kebersihan',
        items: [
            { name: 'Sabun Cuci Piring', category: 'Lainnya', quantity: 4, unitPrice: 8000 },
            { name: 'Lap Microfiber', category: 'Lainnya', quantity: 4, unitPrice: 9000 },
        ],
    },
]

function buildSeed() {
    const today = todayISO()
    const expenses = Array.from({ length: 40 }, (_, i) => {
        const template = SEED_TEMPLATES[i % SEED_TEMPLATES.length]
        const factor = i % 3 === 2 ? 2 : 1 // variasi jumlah barang
        const expenseId = `EXP-${String(40 - i).padStart(3, '0')}`

        const items = template.items.map((item, index) => {
            const quantity = item.quantity * factor
            return {
                id: `${expenseId}-${index + 1}`,
                name: item.name,
                category: item.category,
                quantity,
                unitPrice: item.unitPrice,
                subtotal: calcSubtotal(quantity, item.unitPrice),
            }
        })
        const { amount, category } = summarizeItems(items)
        const byBudi = i % 4 === 3

        return {
            id: expenseId,
            date: addDays(today, -Math.floor(i * 0.8)),
            merchant: template.merchant,
            supplierType: template.supplierType,
            items,
            category, // kategori utama, turunan dari items
            amount, // total harga, turunan dari items
            note: template.note,
            userId: byBudi ? 'USR-003' : 'USR-002',
            createdBy: byBudi ? 'Budi Santoso' : 'Rina Putri',
            source: i % 3 === 0 ? 'Pindai Nota' : 'Input Manual',
            receipt: null,
        }
    })

    // KATA SANDI MOCK, hanya untuk uji di komputer sendiri
    const users = [
        { id: 'USR-001', name: 'Dewi Lestari', email: 'dewi@lapislabu.id', role: 'owner', status: 'aktif', password: 'password123' },
        { id: 'USR-002', name: 'Rina Putri', email: 'rina@lapislabu.id', role: 'admin', status: 'aktif', password: 'password123' },
        { id: 'USR-003', name: 'Budi Santoso', email: 'budi@lapislabu.id', role: 'admin', status: 'nonaktif', password: 'password123' },
    ]

    return { expenses, users, counters: { expense: 40, user: 3 } }
}

export function loadDb() {
    try {
        const raw = localStorage.getItem(DB_KEY)
        if (raw) return JSON.parse(raw)
    } catch {
        // data rusak: buat ulang di bawah
    }
    const seed = buildSeed()
    localStorage.setItem(DB_KEY, JSON.stringify(seed))
    return seed
}

export function saveDb(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
}

export const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

export function publicUser(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }
}