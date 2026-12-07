const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const MONTHS_LONG = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]
const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const pad = (n) => String(n).padStart(2, '0')

export function formatNumber(value) {
    return new Intl.NumberFormat('id-ID').format(Number(value) || 0)
}

export function formatRupiah(value) {
    return `Rp${formatNumber(value)}`
}

export function formatBytes(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}

export function getInitials(name) {
    return name
        .split(' ')
        .filter(Boolean)
        .map((word) => word[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
}

export function firstName(name) {
    return name.split(' ')[0]
}

export function toISODate(date) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISODate(iso) {
    const [year, month, day] = iso.split('-').map(Number)
    return new Date(year, month - 1, day)
}

export function todayISO() {
    return toISODate(new Date())
}

export function addDays(iso, amount) {
    const date = parseISODate(iso)
    date.setDate(date.getDate() + amount)
    return toISODate(date)
}

export function currentMonthValue() {
    return todayISO().slice(0, 7)
}

// 6 bulan terakhir untuk pilihan bulan di Beranda
export function getMonthOptions(count = 6) {
    const now = new Date()
    return Array.from({ length: count }, (_, i) => {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
        return {
            value: `${date.getFullYear()}-${pad(date.getMonth() + 1)}`,
            label: `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`,
        }
    })
}

export function monthRange(yearMonth) {
    const [year, month] = yearMonth.split('-').map(Number)
    return { from: toISODate(new Date(year, month - 1, 1)), to: toISODate(new Date(year, month, 0)) }
}

// Rentang tanggal untuk tab Harian / Mingguan / Bulanan
export function getPeriodRange(period, refISO) {
    const ref = parseISODate(refISO)
    if (period === 'daily') return { from: refISO, to: refISO }
    if (period === 'weekly') {
        const offset = (ref.getDay() + 6) % 7 // Senin = 0
        const from = addDays(refISO, -offset)
        return { from, to: addDays(from, 6) }
    }
    return monthRange(refISO.slice(0, 7))
}

export function formatDateShort(iso) {
    const date = parseISODate(iso)
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]}`
}

export function formatDateMedium(iso) {
    const date = parseISODate(iso)
    return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`
}

export function formatDateLong(iso) {
    const date = parseISODate(iso)
    return `${date.getDate()} ${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
}

export function monthLabel(iso) {
    const date = parseISODate(iso)
    return `${MONTHS_LONG[date.getMonth()]} ${date.getFullYear()}`
}

export function dayLabel(iso) {
    return DAYS_SHORT[parseISODate(iso).getDay()]
}

// Contoh: 01–30 Nov 2026
export function formatRange(from, to) {
    if (from === to) return formatDateLong(from)
    const a = parseISODate(from)
    const b = parseISODate(to)
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
        return `${pad(a.getDate())}–${pad(b.getDate())} ${MONTHS_SHORT[b.getMonth()]} ${b.getFullYear()}`
    }
    return `${formatDateShort(from)} – ${formatDateLong(to)}`
}

// Contoh: 9–15 November 2026
export function formatRangeLong(from, to) {
    const a = parseISODate(from)
    const b = parseISODate(to)
    if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
        return `${a.getDate()}–${b.getDate()} ${MONTHS_LONG[b.getMonth()]} ${b.getFullYear()}`
    }
    return `${a.getDate()} ${MONTHS_LONG[a.getMonth()]} – ${b.getDate()} ${MONTHS_LONG[b.getMonth()]} ${b.getFullYear()}`
}