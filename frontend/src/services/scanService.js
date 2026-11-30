import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay } from '../mocks/db'
import { todayISO } from '../lib/format'

const mock = {
    async scan(file) {
        await delay(1800)
        // Untuk menguji gagal baca: beri nama file yang mengandung kata "buram"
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
        return response.data?.data ?? response.data
    },
}

export const scanService = USE_MOCK ? mock : real