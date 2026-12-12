import { addDays, todayISO } from '../lib/format'
import { calcSubtotal, calcTotal } from '../lib/money'

const DB_KEY = 'lapislabu_mock_db_v3'

/*
  Pemetaan ke database (dipakai saat API asli siap):
  expense.date -> pengeluaran.tanggal_nota      expense.merchant -> pengeluaran.nama_toko
  expense.note -> pengeluaran.catatan           expense.receipt  -> pengeluaran.lampiran
  expense.amount -> pengeluaran.total_harga     expense.userId   -> pengeluaran.id_user
  item.name -> produk.nama_barang               item.unitPrice   -> produk.satuan_harga
  item.quantity -> produk.jumlah_barang         item.subtotal    -> produk.subtotal
  item.category -> produk.id_kategori
*/

const SEED_TEMPLATES = [
    {
        merchant: 'Toko Bahan Kue', note: 'Pembelian labu dan tepung',
        items: [
            { name: 'Labu Kuning (5 kg)', category: 'Bahan baku', quantity: 5, unitPrice: 15000 },
            { name: 'Tepung Terigu (10 kg)', category: 'Bahan baku', quantity: 10, unitPrice: 11000 },
        ],
    },
    {
        merchant: 'Toko Kemasan Jaya', note: 'Kotak hampers ukuran sedang',
        items: [
            { name: 'Kotak Hampers Sedang', category: 'Kemasan', quantity: 20, unitPrice: 9000 },
            { name: 'Pita Satin', category: 'Kemasan', quantity: 10, unitPrice: 6000 },
        ],
    },
    {
        merchant: 'Pasar Segiri', note: 'Gula dan telur',
        items: [
            { name: 'Gula Pasir (kg)', category: 'Bahan baku', quantity: 10, unitPrice: 16500 },
            { name: 'Telur Ayam (kg)', category: 'Bahan baku', quantity: 10, unitPrice: 15000 },
        ],
    },
    {
        merchant: 'Agen Gas Samarinda', note: 'Gas elpiji 12 kg',
        items: [{ name: 'Gas Elpiji 12 kg', category: 'Operasional', quantity: 1, unitPrice: 210000 }],
    },
    {
        merchant: 'Toko Plastik Mandiri', note: 'Plastik dan label',
        items: [
            { name: 'Plastik Pembungkus', category: 'Kemasan', quantity: 5, unitPrice: 11000 },
            { name: 'Stiker Label', category: 'Kemasan', quantity: 4, unitPrice: 10000 },
        ],
    },
    {
        merchant: 'Toko Bahan Kue', note: 'Margarin dan susu',
        items: [
            { name: 'Margarin (kg)', category: 'Bahan baku', quantity: 5, unitPrice: 35000 },
            { name: 'Susu Cair (liter)', category: 'Bahan baku', quantity: 5, unitPrice: 20000 },
        ],
    },
    {
        merchant: 'Minimarket', note: 'Perlengkapan kebersihan',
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
        const factor = i % 3 === 2 ? 2 : 1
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
        const byBudi = i % 4 === 3
        return {
            id: expenseId,
            date: addDays(today, -Math.floor(i * 0.8)),
            merchant: template.merchant,
            items,
            amount: calcTotal(items),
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

    const notifications = [
        {
            id: 'NTF-001', type: 'reminder', read: false, timeLabel: 'Baru saja',
            title: 'Waktunya Catat Pengeluaran Hari Ini',
            message: 'Halo Admin, sudah pukul 20.00 WITA. Jangan lupa catat seluruh transaksi pengeluaran operasional hari ini sebelum tutup toko.',
        },
        {
            id: 'NTF-002', type: 'receipt', read: false, timeLabel: '2 jam lalu',
            title: 'Lengkapi Bukti Struk Transaksi',
            message: 'Pengingat otomatis: masih ada pengeluaran hari ini tanpa foto struk. Ketuk Pindai atau Manual untuk melengkapinya.',
        },
        {
            id: 'NTF-003', type: 'summary', read: true, timeLabel: 'Kemarin, 20.00',
            title: 'Pengingat Rekap Harian Terkirim',
            message: 'Pengingat harian otomatis terkirim ke perangkat Admin untuk memastikan semua nota pembelian sudah terdata.',
        },
    ]

    return {
        expenses,
        users,
        notifications,
        settings: { reminderEnabled: true },
        counters: { expense: 40, user: 3 },
    }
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