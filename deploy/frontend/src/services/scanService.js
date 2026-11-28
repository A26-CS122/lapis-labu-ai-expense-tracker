import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { delay } from '../mocks/db'
import { todayISO } from '../lib/format'

const mock = {
    async scan(file) {
        await delay(1800)
        // Untuk menguji kondisi gagal: beri nama file yang mengandung kata "buram"
        if (file.name.toLowerCase().includes('buram')) throw new Error('UNREADABLE')
        return { date: todayISO(), merchant: 'Toko Bahan Kue', amount: 185000, category: 'Bahan baku' }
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