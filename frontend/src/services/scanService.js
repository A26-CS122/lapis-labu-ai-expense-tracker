import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay } from '../mocks/db'
import { todayISO } from '../lib/format'

const BE_TO_FE_CATEGORY = {
    'Bahan Baku': 'Bahan baku',
    Kemasan: 'Kemasan',
    Operasional: 'Operasional',
    Lainnya: 'Lainnya',
}

function toFeCategory(name) {
    if (!name) return 'Lainnya'
    return BE_TO_FE_CATEGORY[name] ?? name
}

const mock = {
    async scan(file) {
        await delay(1800)
        if (file.name.toLowerCase().includes('buram')) throw new Error('UNREADABLE')
        return {
            date: todayISO(),
            merchant: 'Toko Bahan Kue',
            items: [
                { name: 'Labu Kuning (5 kg)', category: 'Bahan baku', quantity: 5, unitPrice: 15000 },
                { name: 'Tepung Terigu (10 kg)', category: 'Bahan baku', quantity: 10, unitPrice: 11000 },
            ],
        }
    },
}

const real = {
    async scan(file) {
        const body = new FormData()
        body.append('receipt', file)
        const response = await api.post('/expenses/scan', body, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 60000,
        })
        const data = response.data?.data ?? response.data ?? {}
        const ai = data.hasil_ai ?? {}
        // Backend mengirim 'daftar_barang'; 'items' untuk kompatibilitas lama.
        const rawItems = Array.isArray(ai.daftar_barang)
            ? ai.daftar_barang
            : Array.isArray(ai.items)
                ? ai.items
                : []

        const items = rawItems.map((item) => {
            const qty = Number(item.jumlah ?? item.quantity ?? 1)
            const unitPrice = Number(item.harga_satuan ?? item.unitPrice ?? 0)
            return {
                name: item.nama_barang ?? item.name ?? '',
                category: toFeCategory(item.kategori ?? item.category ?? ai.kategori_rekomendasi),
                quantity: qty,
                unitPrice,
            }
        })

        const computedTotal = items.reduce(
            (sum, it) => sum + Math.round(it.unitPrice * it.quantity),
            0,
        )
        const amount = Number(ai.total_nominal ?? 0) || computedTotal

        return {
            date: ai.tanggal_nota || todayISO(),
            merchant: ai.nama_toko || 'Tidak Terbaca',
            category: toFeCategory(ai.kategori_rekomendasi),
            amount,
            items,
            lampiran: data.lampiran ?? null,
            receipt: data.lampiran
                ? { name: data.lampiran, size: Number(data.ukuran_byte ?? 0) }
                : null,
            aiStatus: ai.status ?? 'success',
            aiMessage: ai.pesan ?? response.data?.message ?? '',
        }
    },

    async classifyItem(text) {
        const response = await api.post('/expenses/klasifikasi', { teks_barang: text })
        const data = response.data?.data ?? response.data ?? {}
        return toFeCategory(data.kategori_prediksi)
    },
}

export const scanService = USE_MOCK ? mock : real