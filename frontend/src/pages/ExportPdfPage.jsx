import { useEffect, useState } from 'react'
import { CalendarDays, ChevronDown, FileDown, Printer } from 'lucide-react'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { CATEGORIES } from '../constants/categories'
import {
    firstName,
    formatDateLong,
    formatDateMedium,
    formatRange,
    formatRupiah,
    getPeriodRange,
    todayISO,
} from '../lib/format'
import Button, { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import { DropdownSelect } from '../components/ui/Field'
import { EmptyState, ErrorState } from '../components/ui/Feedback'

const PERIOD_OPTIONS = [
    { value: 'daily', label: 'Harian' },
    { value: 'weekly', label: 'Mingguan' },
    { value: 'monthly', label: 'Bulanan' },
]

const CATEGORY_OPTIONS = [
    { value: '', label: 'Kategori: Semua' },
    ...CATEGORIES.map((item) => ({ value: item, label: item })),
]

function extractItems(expense) {
    if (!expense) return []
    if (Array.isArray(expense.items) && expense.items.length > 0) return expense.items
    if (Array.isArray(expense.details) && expense.details.length > 0) return expense.details
    if (Array.isArray(expense.lines) && expense.lines.length > 0) return expense.lines
    return []
}

function formatItemRow(item, idx) {
    if (typeof item === 'string') {
        return { key: `${idx}-${item}`, name: item, meta: '', total: null }
    }
    const name = item.name || item.itemName || item.title || item.label || `Barang ${idx + 1}`
    const qty = item.qty ?? item.quantity ?? item.jumlah
    const unit = item.unit || item.satuan || ''
    const price = item.price ?? item.unitPrice ?? item.harga
    const subtotal = item.subtotal ?? item.total ?? (qty != null && price != null ? Number(qty) * Number(price) : null)

    const parts = []
    if (qty != null) parts.push(`${qty}${unit ? ` ${unit}` : ''}`)
    if (price != null) parts.push(`@${formatRupiah(price)}`)

    return {
        key: item.id || `${idx}-${name}`,
        name,
        meta: parts.join(' '),
        total: subtotal != null ? Number(subtotal) : null,
    }
}

export default function ExportPdfPage({ title = 'Laporan' }) {
    const toast = useToast()
    const [period, setPeriod] = useState('monthly')
    const [refDate, setRefDate] = useState(() => todayISO())
    const [category, setCategory] = useState('')
    const [detailedItemsById, setDetailedItemsById] = useState({})
    const [loadingDetails, setLoadingDetails] = useState(false)

    const { from, to } = getPeriodRange(period, refDate || todayISO())

    const { data, loading, error, reload } = useQuery(
        `export-pdf|${from}|${to}|${category}`,
        () =>
            expenseService.list({
                from,
                to,
                category,
                page: 1,
                pageSize: 100,
            }),
    )

    useEffect(() => {
        let cancelled = false
        async function loadMissingDetails() {
            if (!data?.items?.length || typeof expenseService.get !== 'function') return

            const missing = data.items.filter(
                (row) => extractItems(row).length === 0 && !detailedItemsById[row.id],
            )
            if (missing.length === 0) return

            setLoadingDetails(true)
            try {
                const entries = await Promise.all(
                    missing.map(async (row) => {
                        try {
                            const detail = await expenseService.get(row.id)
                            return [row.id, extractItems(detail)]
                        } catch {
                            return [row.id, []]
                        }
                    }),
                )
                if (!cancelled) {
                    setDetailedItemsById((prev) => ({
                        ...prev,
                        ...Object.fromEntries(entries),
                    }))
                }
            } finally {
                if (!cancelled) setLoadingDetails(false)
            }
        }

        loadMissingDetails()
        return () => {
            cancelled = true
        }
    }, [data, detailedItemsById])

    function getRowItems(row) {
        const direct = extractItems(row)
        if (direct.length > 0) return direct.map(formatItemRow)
        const fetched = detailedItemsById[row.id] || []
        return fetched.map(formatItemRow)
    }

    function handlePrintPdf() {
        const items = data?.items ?? []
        if (items.length === 0) {
            toast.error('Tidak ada data pengeluaran pada rentang ini untuk diekspor')
            return
        }
        window.print()
    }

    const items = data?.items ?? []
    const byCategory = Array.isArray(data?.byCategory) ? data.byCategory : []
    const totalAmount = data?.totalAmount ?? 0
    const totalCount = data?.total ?? items.length

    return (
        <div className="space-y-3.5">
            <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          html, body, #root, #root > div, #root > div > div, main {
            height: auto !important;
            min-height: 0 !important;
            overflow: visible !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
          }
          body > *:not(#root) {
            display: none !important;
          }
          .no-print,
          aside,
          header,
          nav {
            display: none !important;
          }
          #pdf-document-template {
            position: static !important;
            display: block !important;
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            color: #111111 !important;
            border: none !important;
            box-shadow: none !important;
          }
          .print-break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
      `}</style>

            {/* Tombol Kembali & Ekspor PDF terbagi 2 rata */}
            <div className="no-print grid w-full grid-cols-2 gap-2.5">
                <LinkButton
                    to="/laporan"
                    variant="secondary"
                    className="w-full justify-center whitespace-nowrap px-3 py-2 text-xs sm:text-sm"
                >
                    ‹ Kembali
                </LinkButton>

                <Button
                    type="button"
                    onClick={handlePrintPdf}
                    disabled={loading || loadingDetails || items.length === 0}
                    className="w-full justify-center whitespace-nowrap px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm"
                >
                    <FileDown className="h-4 w-4 shrink-0" aria-hidden />
                    Ekspor PDF
                </Button>
            </div>

            {/* Pengaturan filter ekspor */}
            <Card className="no-print space-y-3 p-4">
                <div>
                    <h2 className="text-base font-bold">{title}</h2>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                        Atur periode, tanggal acuan, dan kategori lalu klik &ldquo;Ekspor PDF&rdquo;.
                    </p>
                </div>

                <div className="grid gap-2.5 md:grid-cols-3">
                    <DropdownSelect
                        aria-label="Periode laporan"
                        value={period}
                        options={PERIOD_OPTIONS}
                        onChange={(e) => setPeriod(e.target.value)}
                    />

                    <label className="relative flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white px-3.5 py-2.5 text-sm dark:border-white/10 dark:bg-charcoal-card">
                        <CalendarDays className="h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
                        <span className="flex-1 truncate text-xs sm:text-sm">{formatRange(from, to)}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
                        <input
                            type="date"
                            aria-label="Pilih tanggal acuan"
                            value={refDate}
                            onChange={(e) => setRefDate(e.target.value)}
                            onClick={(e) => {
                                try {
                                    e.currentTarget.showPicker()
                                } catch {
                                    // peramban lama
                                }
                            }}
                            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        />
                    </label>

                    <DropdownSelect
                        aria-label="Kategori"
                        value={category}
                        options={CATEGORY_OPTIONS}
                        placeholder="Kategori: Semua"
                        onChange={(e) => setCategory(e.target.value)}
                    />
                </div>
            </Card>

            {!data && loading && (
                <div
                    role="status"
                    aria-label="Menyiapkan data laporan"
                    className="no-print flex min-h-[40dvh] w-full flex-col items-center justify-center gap-3 py-8"
                >
                    <div className="relative flex h-14 w-14 items-center justify-center">
                        <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-pumpkin/20" />
                        <div
                            aria-hidden
                            className="relative flex items-center gap-1.5 rounded-2xl border border-pumpkin/25 bg-white px-3 py-2.5 shadow-sm dark:border-white/10 dark:bg-charcoal-card"
                        >
                            <span className="h-2 w-2 animate-bounce rounded-full bg-pumpkin [animation-delay:-0.25s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.12s]" />
                            <span className="h-2 w-2 animate-bounce rounded-full bg-leaf" />
                        </div>
                    </div>
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        Menyiapkan rekap laporan...
                    </p>
                </div>
            )}

            {!data && error && (
                <div className="no-print flex min-h-[40dvh] w-full items-center justify-center">
                    <ErrorState onRetry={reload} />
                </div>
            )}

            {/* Template Dokumen Laporan Lengkap per Transaksi + Rincian Barang */}
            {data && (
                <div
                    id="pdf-document-template"
                    className={`rounded-2xl border border-black/10 bg-white p-4 text-charcoal shadow-sm dark:border-white/10 dark:bg-charcoal-card dark:text-cream sm:p-6 ${loading || loadingDetails ? 'opacity-70 transition-opacity' : ''
                        }`}
                >
                    {/* Kop Dokumen */}
                    <div className="print-break-inside-avoid flex flex-col justify-between gap-3 border-b-2 border-charcoal/80 pb-3.5 dark:border-cream/70 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-pumpkin">
                                LAPIS LABU SAMARINDA · REKAP PENGELUARAN
                            </p>
                            <h3 className="mt-0.5 text-lg font-extrabold tracking-tight sm:text-xl">
                                LAPORAN RINCIAN PENGELUARAN
                            </h3>
                            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-neutral-600 dark:text-neutral-300">
                                <span>
                                    <strong className="font-semibold">Periode:</strong> {formatRange(from, to)}
                                </span>
                                <span>
                                    <strong className="font-semibold">Kategori:</strong> {category || 'Semua'}
                                </span>
                                <span>
                                    <strong className="font-semibold">Transaksi:</strong> {totalCount}
                                </span>
                                <span>
                                    <strong className="font-semibold">Cetak:</strong> {formatDateLong(todayISO())}
                                </span>
                            </div>
                        </div>

                        <div className="shrink-0 rounded-xl border border-black/10 bg-[#faf6ee] px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5 sm:text-right">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                                Total Pengeluaran
                            </p>
                            <p className="mt-0.5 text-lg font-extrabold text-pumpkin sm:text-xl">
                                {formatRupiah(totalAmount)}
                            </p>
                        </div>
                    </div>

                    {/* Ringkasan per Kategori */}
                    {byCategory.length > 0 && (
                        <div className="print-break-inside-avoid mt-4">
                            <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                                Ringkasan per Kategori
                            </h4>
                            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                                {byCategory.map((row) => (
                                    <div
                                        key={row.category}
                                        className="rounded-xl border border-black/10 bg-[#faf7f2] px-3 py-2 dark:border-white/10 dark:bg-white/5"
                                    >
                                        <p className="wrap-break-word text-[11px] text-neutral-600 dark:text-neutral-300">{row.category}</p>
                                        <p className="mt-0.5 text-xs font-bold">{formatRupiah(row.amount)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Rincian Transaksi & Daftar Barang */}
                    <div className="mt-5">
                        <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            Rincian Transaksi &amp; Barang
                        </h4>

                        {items.length === 0 ? (
                            <EmptyState
                                title="Tidak ada data untuk diekspor"
                                description="Coba ubah periode, tanggal acuan, atau kategori filter."
                            />
                        ) : (
                            <div className="space-y-2.5">
                                {items.map((row, index) => {
                                    const parsedItems = getRowItems(row)
                                    return (
                                        <div
                                            key={row.id}
                                            className="print-break-inside-avoid rounded-xl border border-black/10 p-3 dark:border-white/10"
                                        >
                                            <div className="flex items-start justify-between gap-2 border-b border-black/10 pb-2 dark:border-white/10">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                        <span className="text-[11px] font-bold text-neutral-400">#{index + 1}</span>
                                                        <span className="wrap-break-word text-xs font-bold sm:text-sm">{row.merchant}</span>
                                                        {row.category && <Badge tone="gray">{row.category}</Badge>}
                                                    </div>
                                                    <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                                                        {formatDateMedium(row.date)}
                                                        {row.createdBy ? ` · ${firstName(row.createdBy)}` : ''}
                                                        {row.id ? ` · ${row.id}` : ''}
                                                    </p>
                                                </div>

                                                <div className="shrink-0 text-right">
                                                    <p className="text-xs font-extrabold sm:text-sm">
                                                        {formatRupiah(row.displayAmount ?? row.amount)}
                                                    </p>
                                                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
                                                        {row.itemCount ?? parsedItems.length} barang
                                                    </p>
                                                </div>
                                            </div>

                                            {parsedItems.length > 0 ? (
                                                <ul className="mt-2 space-y-1 text-xs">
                                                    {parsedItems.map((it) => (
                                                        <li
                                                            key={it.key}
                                                            className="flex items-start justify-between gap-2.5 rounded-lg bg-[#faf7f2] px-2.5 py-1.5 dark:bg-white/5"
                                                        >
                                                            <div className="min-w-0 flex-1 wrap-break-word font-medium">
                                                                <span>• {it.name}</span>
                                                                {it.meta && (
                                                                    <span className="ml-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                                                                        ({it.meta})
                                                                    </span>
                                                                )}
                                                            </div>
                                                            {it.total != null && (
                                                                <span className="shrink-0 font-semibold">{formatRupiah(it.total)}</span>
                                                            )}
                                                        </li>
                                                    ))}
                                                </ul>
                                            ) : (
                                                <p className="mt-1.5 text-[11px] italic text-neutral-400">
                                                    Rincian nama barang tidak tercatat ({row.itemCount ?? 0} barang).
                                                </p>
                                            )}
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    {/* Footer Dokumen */}
                    <div className="print-break-inside-avoid mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/15 pt-2.5 text-[11px] text-neutral-500 dark:border-white/15 dark:text-neutral-400">
                        <span>Lapis Labu Samarinda</span>
                        <span className="no-print inline-flex items-center gap-1">
                            <Printer className="h-3.5 w-3.5" aria-hidden />
                            Pilih &ldquo;Simpan sebagai PDF&rdquo; di dialog cetak
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}