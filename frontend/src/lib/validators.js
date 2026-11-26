import { todayISO } from './format'

export const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10 MB

export function validateImageFile(file) {
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
        return 'File tidak didukung. Gunakan foto JPG atau PNG.'
    }
    if (file.size > MAX_IMAGE_SIZE) return 'Ukuran file melebihi 10 MB.'
    return ''
}

export function validateExpense(values) {
    const errors = {}
    if (!values.date) errors.date = 'Tanggal wajib diisi'
    else if (values.date > todayISO()) errors.date = 'Tanggal tidak boleh di masa depan'
    if (!values.merchant.trim()) errors.merchant = 'Nama toko wajib diisi'
    if (!values.category) errors.category = 'Kategori wajib dipilih'
    const amount = Number(values.amount)
    if (!values.amount || !Number.isFinite(amount) || amount <= 0) {
        errors.amount = 'Jumlah harus lebih dari 0'
    }
    return errors
}

export function validateUser(values, { requirePassword }) {
    const errors = {}
    if (!values.name.trim()) errors.name = 'Nama lengkap wajib diisi'
    if (!values.email.trim()) errors.email = 'Email wajib diisi'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
        errors.email = 'Format email tidak valid'
    }
    if (requirePassword && !values.password) {
        errors.password = 'Kata sandi sementara wajib diisi'
    } else if (values.password && values.password.length < 8) {
        errors.password = 'Kata sandi minimal 8 karakter'
    }
    return errors
}