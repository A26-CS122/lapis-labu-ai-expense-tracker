import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronDown, Download, Plus, Search, TriangleAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { expenseService } from '../services/expenseService'
import { CATEGORIES } from '../constants/categories'
import { USE_MOCK } from '../lib/env'
import {
  firstName, formatDateMedium, formatDateShort, formatRange, formatRupiah, getPeriodRange, monthLabel, todayISO,
} from '../lib/format'
import Button, { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState, PageLoading } from '../components/ui/Feedback'
import { Input, Select } from '../components/ui/Field'
import Pagination from '../components/ui/Pagination'

const PERIODS = [
  { id: 'daily', label: 'Harian' },
  { id: 'weekly', label: 'Mingguan' },
  { id: 'monthly', label: 'Bulanan' },
]
const COUNT_LABEL = { daily: 'Transaksi hari ini', weekly: 'Transaksi minggu ini', monthly: 'Transaksi bulan ini' }
const BAR_COLOR = {
  'Bahan baku': 'bg-pumpkin',
  Kemasan: 'bg-leaf',
  Operasional: 'bg-[#f2b134]',
  Lainnya: 'bg-[#8b7355]',
}
const PAGE_SIZE = 5
const COLUMNS = 'grid grid-cols-[110px_120px_minmax(0,1fr)_130px_110px_170px]'

const Divider = () => <span className="h-3 w-px bg-black/15 dark:bg-white/20" />

export default function ReportsPage() {
  const { role } = useAuth()
  const readOnly = role === 'owner'
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [period, setPeriod] = useState('monthly')
  const [draft, setDraft] = useState(() => ({ refDate: todayISO(), category: '', search: '' }))
  const [applied, setApplied] = useState(draft)
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { from, to } = getPeriodRange(period, applied.refDate || todayISO())
  const draftRange = getPeriodRange(period, draft.refDate || todayISO())

  const { data, loading, error, reload } = useQuery(
    `reports|${from}|${to}|${applied.category}|${applied.search}|${page}`,
    () =>
      expenseService.list({
        from, to, category: applied.category, q: applied.search, page, pageSize: PAGE_SIZE,
      }),
  )

  // Di mobile filter langsung berlaku; di desktop menunggu tombol "Terapkan"
  function update(patch) {
    setDraft((current) => ({ ...current, ...patch }))
    if (isMobile) {
      setApplied((current) => ({ ...current, ...patch }))
      setPage(1)
    }
  }

  function applyFilters() {
    setApplied(draft)
    setPage(1)
  }

  // Tombol X di kolom cari: langsung menghapus kata kunci dan menerapkannya
  function clearSearch() {
    setDraft((current) => ({ ...current, search: '' }))
    setApplied((current) => ({ ...current, search: '' }))
    setPage(1)
  }

  function choosePeriod(id) {
    setPeriod(id)
    setApplied(draft)
    setPage(1)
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
    <Button
      variant={isMobile ? 'outline' : 'secondary'}
      className={isMobile && readOnly ? 'w-full' : ''}
      onClick={() => toast.info('Ekspor PDF akan tersedia di tahap berikutnya')}
    >
      <Download className="h-4 w-4" aria-hidden />
      Ekspor PDF
    </Button>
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
          className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition ${period === item.id ? 'bg-pumpkin text-white' : 'text-neutral-500 hover:bg-cream dark:hover:bg-charcoal'
            }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  )

  const dateControl = (
    <label className="relative flex cursor-pointer items-center gap-2 rounded-xl border border-black/10 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-charcoal-card">
      <CalendarDays className="h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
      <span className="flex-1 truncate">{formatRange(draftRange.from, draftRange.to)}</span>
      <ChevronDown className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
      <input
        type="date"
        aria-label="Pilih tanggal acuan"
        value={draft.refDate}
        onChange={(e) => update({ refDate: e.target.value })}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker()
          } catch {
            // peramban lama: pakai kontrol bawaan
          }
        }}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </label>
  )

  const categorySelect = (
    <Select aria-label="Kategori" value={draft.category} onChange={(e) => update({ category: e.target.value })}>
      <option value="">Kategori: Semua</option>
      {CATEGORIES.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </Select>
  )

  const searchInput = (
    <Input
      icon={Search}
      placeholder={isMobile ? 'Cari pengeluaran...' : 'Cari pengeluaran atau pemasok...'}
      value={draft.search}
      onChange={(e) => update({ search: e.target.value })}
      onClear={clearSearch}
      onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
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
      {!isMobile && data && (
        <div className={`grid gap-3 md:grid-cols-3 ${loading ? 'opacity-60 transition-opacity' : ''}`}>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Ringkasan Pengeluaran</p>
            <p className="mt-1 text-2xl font-bold">{formatRupiah(data.totalAmount)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{COUNT_LABEL[period]}</p>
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
        <div className="space-y-3">
          {searchInput}
          <div className="grid grid-cols-2 gap-3">
            {dateControl}
            {categorySelect}
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-[210px_210px_minmax(0,1fr)_auto]">
          {dateControl}
          {categorySelect}
          {searchInput}
          <button
            type="button"
            onClick={applyFilters}
            className="rounded-xl bg-pumpkin/10 px-6 py-3 text-sm font-semibold text-pumpkin ring-1 ring-pumpkin/30 transition hover:bg-pumpkin/20"
          >
            Terapkan
          </button>
        </div>
      )}

      {!data && loading && <PageLoading />}
      {!data && error && <ErrorState onRetry={reload} />}

      {data && (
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
                onChange={setPage}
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