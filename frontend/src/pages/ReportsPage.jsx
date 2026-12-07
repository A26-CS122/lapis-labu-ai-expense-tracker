import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronDown, Download, Plus, RotateCcw, Search, TriangleAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { expenseService } from '../services/expenseService'
import { CATEGORIES } from '../constants/categories'
import { USE_MOCK } from '../lib/env'
import {
  addDays, firstName, formatDateMedium, formatDateShort, formatRange, formatRupiah, getPeriodRange, monthLabel, todayISO,
} from '../lib/format'
import { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
import { Input } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'
import PeriodPickerModal from '../components/reports/PeriodPickerModal'

const PERIODS = [
  { id: 'daily', label: 'Harian' },
  { id: 'weekly', label: 'Mingguan' },
  { id: 'monthly', label: 'Bulanan' },
]
const COUNT_LABEL = {
  daily: 'Transaksi hari ini',
  weekly: 'Transaksi minggu ini',
  monthly: 'Transaksi bulan ini',
}
const BAR_COLOR = {
  'Bahan baku': 'bg-pumpkin',
  Kemasan: 'bg-leaf',
  Operasional: 'bg-[#f2b134]',
  Lainnya: 'bg-[#8b7355]',
}
const CATEGORY_PILLS = [
  { value: '', label: 'Semua' },
  ...CATEGORIES.map((item) => ({ value: item, label: item })),
]
const PAGE_SIZE = 5
const COLUMNS = 'grid grid-cols-[110px_120px_minmax(0,1fr)_130px_110px_170px]'

const Divider = () => <span className="h-3 w-px bg-black/15 dark:bg-white/20" />

function ReportsLoader() {
  return (
    <div
      role="status"
      aria-label="Memuat laporan pengeluaran"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-cream/75 backdrop-blur-[2px] dark:bg-charcoal/75"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 animate-ping rounded-full bg-pumpkin/20"
        />
        <span
          aria-hidden
          className="absolute inset-1.5 animate-pulse rounded-full bg-amber-300/25"
        />
        <div
          aria-hidden
          className="relative flex items-center gap-1.5 rounded-2xl border border-pumpkin/25 bg-white px-3.5 py-3 shadow-md dark:border-white/10 dark:bg-charcoal-card"
        >
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-pumpkin [animation-delay:-0.25s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.12s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-leaf" />
        </div>
      </div>
      <p className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-300">
        Memuat laporan...
      </p>
    </div>
  )
}

function FilterSkeleton({ isMobile }) {
  return (
    <div
      role="status"
      aria-label="Memperbarui data laporan"
      className="animate-pulse space-y-4"
    >
      {isMobile ? (
        <div className="rounded-2xl border-b-4 border-pumpkin/30 bg-white p-4 dark:bg-charcoal-card">
          <div className="h-3 w-28 rounded bg-neutral-200 dark:bg-white/10" />
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="h-7 w-40 rounded-lg bg-neutral-200 dark:bg-white/10" />
            <div className="h-5 w-20 rounded-full bg-neutral-200 dark:bg-white/10" />
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card"
            >
              <div className="h-3 w-28 rounded bg-neutral-200 dark:bg-white/10" />
              <div className="mt-2.5 h-7 w-32 rounded-lg bg-neutral-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      )}

      {isMobile && <div className="h-4 w-36 rounded bg-neutral-200 dark:bg-white/10" />}

      <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card md:p-5">
        <div className="divide-y divide-black/5 dark:divide-white/10">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-2.5">
                <div className="h-3.5 w-24 rounded bg-neutral-200 dark:bg-white/10" />
                <div className="h-5 w-16 rounded-full bg-neutral-200 dark:bg-white/10" />
                <div className="hidden h-3.5 w-36 rounded bg-neutral-200 dark:bg-white/10 md:block" />
              </div>
              <div className="h-4 w-24 rounded bg-neutral-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card md:p-5">
        <div className="mb-3 h-4 w-44 rounded bg-neutral-200 dark:bg-white/10" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between">
                <div className="h-3 w-20 rounded bg-neutral-200 dark:bg-white/10" />
                <div className="h-3 w-16 rounded bg-neutral-200 dark:bg-white/10" />
              </div>
              <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ReportsPage() {
  const { role } = useAuth()
  const readOnly = role === 'owner'
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const initialToday = todayISO()
  const [period, setPeriod] = useState('monthly')
  const [customRange, setCustomRange] = useState(null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [draft, setDraft] = useState(() => ({ refDate: initialToday, category: '', search: '' }))
  const [applied, setApplied] = useState(draft)
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [filtering, setFiltering] = useState(false)

  const computedAppliedRange =
    period === 'weekly' && customRange
      ? customRange
      : getPeriodRange(period, applied.refDate || initialToday)
  const { from, to } = computedAppliedRange

  const draftRange =
    period === 'weekly' && customRange
      ? customRange
      : getPeriodRange(period, draft.refDate || initialToday)

  const { data, loading, error, reload } = useQuery(
    `reports|${from}|${to}|${applied.category}|${applied.search}|${page}`,
    () =>
      expenseService.list({
        from,
        to,
        category: applied.category,
        q: applied.search,
        page,
        pageSize: PAGE_SIZE,
      }),
  )

  const isFiltering = filtering && loading
  const showFilterSkeleton = Boolean(data) && isFiltering

  const hasActiveFilter =
    period !== 'monthly' ||
    Boolean(customRange) ||
    draft.refDate !== initialToday ||
    Boolean(draft.category) ||
    Boolean(draft.search.trim())

  function update(patch) {
    setFiltering(true)
    setDraft((current) => ({ ...current, ...patch }))
    setApplied((current) => ({ ...current, ...patch }))
    setPage(1)
  }

  function clearSearch() {
    setFiltering(true)
    setDraft((current) => ({ ...current, search: '' }))
    setApplied((current) => ({ ...current, search: '' }))
    setPage(1)
  }

  function resetFilters() {
    const freshToday = todayISO()
    const resetState = { refDate: freshToday, category: '', search: '' }
    setFiltering(true)
    setPeriod('monthly')
    setCustomRange(null)
    setDraft(resetState)
    setApplied(resetState)
    setPage(1)
  }

  function choosePeriod(id) {
    setFiltering(true)
    if (id === 'weekly') {
      const start = draft.refDate || initialToday
      setCustomRange({ from: start, to: addDays(start, 6) })
    } else {
      setCustomRange(null)
    }
    setPeriod(id)
    setApplied(draft)
    setPage(1)
  }

  function handlePickerConfirm({ mode, from: nextFrom, to: nextTo, refDate }) {
    setPickerOpen(false)
    setFiltering(true)
    if (mode === 'weekly') {
      const start = nextFrom || refDate || initialToday
      const end = nextTo || addDays(start, 6)
      setCustomRange({ from: start, to: end })
      setPeriod('weekly')
    } else if (mode === 'daily') {
      setCustomRange(null)
      setPeriod('daily')
    } else {
      setCustomRange(null)
      setPeriod('monthly')
    }
    setDraft((current) => ({ ...current, refDate }))
    setApplied((current) => ({ ...current, refDate }))
    setPage(1)
  }

  function handlePageChange(nextPage) {
    setFiltering(true)
    setPage(nextPage)
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await expenseService.remove(target.id)
      toast.success('Pengeluaran berhasil dihapus')
      setTarget(null)
      reload()
    } catch {
      toast.error('Gagal menghapus, coba lagi')
    } finally {
      setDeleting(false)
    }
  }

  function renderActions(row) {
    return readOnly ? (
      <Link to={`/laporan/${row.id}`} className="font-semibold text-pumpkin">
        Detail
      </Link>
    ) : (
      <>
        <Link to={`/laporan/${row.id}`} className="font-semibold text-pumpkin">Detail</Link>
        <Divider />
        <Link to={`/laporan/${row.id}/ubah`} className="font-semibold">Ubah</Link>
        <Divider />
        <button type="button" onClick={() => setTarget(row)} className="font-semibold text-danger">
          Hapus
        </button>
      </>
    )
  }

  const exportButton = (
    <LinkButton
      to="/laporan/ekspor-pdf"
      variant={isMobile ? 'outline' : 'secondary'}
      className={isMobile && readOnly ? 'w-full' : ''}
    >
      <Download className="h-4 w-4" aria-hidden />
      Ekspor PDF
    </LinkButton>
  )
  const addButton = !readOnly && (
    <LinkButton to="/manual">
      <Plus className="h-4 w-4" aria-hidden />
      Pengeluaran
    </LinkButton>
  )

  const periodTabs = (
    <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-white p-1 ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10 md:w-auto">
      {PERIODS.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => choosePeriod(item.id)}
          className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${period === item.id
            ? 'bg-pumpkin text-white'
            : 'text-neutral-500 hover:bg-cream dark:hover:bg-charcoal'
            }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )

  const dateControl = (
    <button
      type="button"
      onClick={() => setPickerOpen(true)}
      aria-label="Filter tanggal atau periode"
      className="flex w-full items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-3 text-left text-sm transition hover:border-pumpkin/40 dark:border-white/10 dark:bg-charcoal-card md:w-auto md:min-w-52"
    >
      <CalendarDays className="h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
      <span className="flex-1 truncate text-xs sm:text-sm">{formatRange(draftRange.from, draftRange.to)}</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
    </button>
  )

  const resetButton = hasActiveFilter && (
    <button
      type="button"
      onClick={resetFilters}
      aria-label="Reset Filter"
      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-pumpkin/30 bg-pumpkin/10 px-3 py-3 text-xs font-semibold text-pumpkin transition hover:bg-pumpkin/20 md:py-2.5"
    >
      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
      <span>Reset</span>
    </button>
  )

  const categoryPills = (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="tablist"
        aria-label="Filter kategori"
        className="-mx-4 flex flex-1 items-center gap-2 overflow-x-auto px-4 pb-1 no-scrollbar md:mx-0 md:flex-wrap md:px-0 md:pb-0"
      >
        {CATEGORY_PILLS.map((pill) => {
          const active = draft.category === pill.value
          return (
            <button
              key={pill.value || 'all'}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => update({ category: pill.value })}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${active
                ? 'bg-pumpkin text-white shadow-sm'
                : 'bg-white text-neutral-600 ring-1 ring-black/10 hover:border-pumpkin/40 hover:text-pumpkin dark:bg-charcoal-card dark:text-neutral-300 dark:ring-white/10'
                }`}
            >
              {pill.label}
            </button>
          )
        })}
      </div>
      {!isMobile && resetButton}
    </div>
  )

  const searchInput = (
    <Input
      icon={Search}
      placeholder={isMobile ? 'Cari pengeluaran...' : 'Cari pengeluaran atau pemasok...'}
      value={draft.search}
      onChange={(e) => update({ search: e.target.value })}
      onClear={clearSearch}
    />
  )

  const categoryTotal = data ? data.byCategory.reduce((total, row) => total + row.amount, 0) : 0

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {periodTabs}
        {!isMobile && (
          <div className="flex gap-2">
            {exportButton}
            {addButton}
          </div>
        )}
      </div>

      {/* Desktop: 3 kartu ringkasan */}
      {!isMobile && data && !showFilterSkeleton && (
        <div className={`grid gap-3 md:grid-cols-3 ${loading ? 'opacity-60 transition-opacity' : ''}`}>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Ringkasan Pengeluaran</p>
            <p className="mt-1 text-2xl font-bold">{formatRupiah(data.totalAmount)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{COUNT_LABEL[period] ?? COUNT_LABEL.monthly}</p>
            <p className="mt-1 text-2xl font-bold">{data.total} transaksi</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Rata-rata / transaksi</p>
            <p className="mt-1 text-2xl font-bold">{formatRupiah(data.averageAmount)}</p>
          </Card>
        </div>
      )}

      {/* Filter */}
      {isMobile ? (
        <div className="space-y-2.5">
          {dateControl}
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">{searchInput}</div>
            {resetButton}
          </div>
          {categoryPills}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
            {dateControl}
            {searchInput}
          </div>
          {categoryPills}
        </div>
      )}

      {!data && loading && <ReportsLoader />}
      {!data && error && (
        <div className="flex min-h-[calc(100dvh-16rem)] w-full items-center justify-center md:min-h-[calc(100dvh-12rem)]">
          <ErrorState onRetry={reload} />
        </div>
      )}

      {data && showFilterSkeleton && <FilterSkeleton isMobile={isMobile} />}

      {data && !showFilterSkeleton && (
        <div className={loading ? 'space-y-4 opacity-60 transition-opacity' : 'space-y-4'}>
          {/* Mobile: kartu ringkasan */}
          {isMobile && (
            <Card className="border-b-4 border-pumpkin/70">
              <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                Ringkasan Pengeluaran
              </p>
              <div className="mt-1 flex items-center justify-between gap-2">
                <p className="whitespace-nowrap text-2xl font-bold">{formatRupiah(data.totalAmount)}</p>
                <Badge tone="gray">{data.total} transaksi</Badge>
              </div>
            </Card>
          )}

          {isMobile && <h2 className="font-semibold">Daftar Pengeluaran</h2>}

          <Card className="p-0">
            {data.items.length === 0 ? (
              <EmptyState title="Data tidak ditemukan" description="Ubah periode, kategori, atau kata kunci pencarian." />
            ) : isMobile ? (
              <ul className="divide-y divide-black/5 px-4 dark:divide-white/10">
                {data.items.map((row) => (
                  <li key={row.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 whitespace-nowrap text-sm font-medium">
                        {formatDateShort(row.date)}
                        <span className="text-neutral-300" aria-hidden>•</span>
                        <Badge tone="gray">{row.itemCount} barang</Badge>
                      </p>
                      <p className="shrink-0 whitespace-nowrap text-sm font-bold">{formatRupiah(row.displayAmount)}</p>
                    </div>
                    <div className="mt-1.5 flex items-center gap-3 text-xs">{renderActions(row)}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <div className={`${COLUMNS} gap-3 border-b border-black/5 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:border-white/10`}>
                  <span>Tanggal</span>
                  <span>Rincian barang</span>
                  <span>Pemasok</span>
                  <span>Jumlah</span>
                  <span>Dicatat oleh</span>
                  <span>Aksi</span>
                </div>
                <ul className="divide-y divide-black/5 dark:divide-white/10">
                  {data.items.map((row) => (
                    <li key={row.id} className={`${COLUMNS} items-center gap-3 px-5 py-3 text-sm`}>
                      <span>{formatDateMedium(row.date)}</span>
                      <span><Badge tone="gray">{row.itemCount} barang</Badge></span>
                      <span className="truncate font-semibold">{row.merchant}</span>
                      <span className="font-bold">{formatRupiah(row.displayAmount)}</span>
                      <span>{firstName(row.createdBy)}</span>
                      <span className="flex items-center gap-2 text-xs">{renderActions(row)}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className="border-t border-black/5 px-4 py-3 dark:border-white/10 md:px-5">
              <Pagination
                compact={isMobile}
                page={data.page}
                totalPages={data.totalPages}
                total={data.total}
                pageSize={data.pageSize}
                onChange={handlePageChange}
              />
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 font-semibold">
              Rekap Kategori{!isMobile && ` · ${period === 'monthly' ? monthLabel(from) : formatRange(from, to)}`}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {data.byCategory.map((row) => (
                <li key={row.category}>
                  <div className="flex justify-between gap-2 text-xs">
                    <span>{row.category}</span>
                    <span className="font-bold">{formatRupiah(row.amount)}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full ${BAR_COLOR[row.category] ?? 'bg-pumpkin'}`}
                      style={{ width: `${categoryTotal ? (row.amount / categoryTotal) * 100 : 0}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            {USE_MOCK && !isMobile && (
              <p className="mt-4 border-t border-black/5 pt-3 text-[11px] text-neutral-400 dark:border-white/10">
                Contoh data · Ringkasan mengikuti periode yang dipilih
              </p>
            )}
          </Card>

          {isMobile && (
            <div className={readOnly ? '' : 'grid grid-cols-2 gap-3'}>
              {exportButton}
              {addButton}
            </div>
          )}
        </div>
      )}

      <PeriodPickerModal
        open={pickerOpen}
        period={period}
        initialFrom={from}
        initialTo={to}
        onClose={() => setPickerOpen(false)}
        onConfirm={handlePickerConfirm}
      />

      <ConfirmDialog
        open={Boolean(target)}
        title="Hapus pengeluaran ini?"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      >
        {target && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#f6efe3] p-3 text-xs dark:bg-white/5">
              <p className="text-neutral-500">
                {target.id} · {formatDateMedium(target.date)}
              </p>
              <p className="font-medium">
                {target.itemCount} barang · {target.merchant}
              </p>
              <p className="mt-1 text-lg font-bold">{formatRupiah(target.amount)}</p>
            </div>
            <p className="flex items-center justify-center gap-1 text-xs text-danger">
              <TriangleAlert className="h-3.5 w-3.5" aria-hidden />
              Data yang dihapus tidak dapat dikembalikan.
            </p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}