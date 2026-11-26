import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Plus, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { CATEGORIES } from '../constants/categories'
import { formatDateShort, formatRange, formatRupiah, getPeriodRange, todayISO } from '../lib/format'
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
const PAGE_SIZE = 5

const Divider = () => <span className="h-3 w-px bg-black/15 dark:bg-white/20" />

export default function ReportsPage() {
  const { role } = useAuth()
  const readOnly = role === 'owner'
  const toast = useToast()
  const [period, setPeriod] = useState('monthly')
  const [refDate, setRefDate] = useState(todayISO)
  const [category, setCategory] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { from, to } = getPeriodRange(period, refDate || todayISO())
  const { data, loading, error, reload } = useQuery(
    `reports|${from}|${to}|${category}|${search}|${page}`,
    () => expenseService.list({ from, to, category, q: search, page, pageSize: PAGE_SIZE }),
  )

  function changeFilter(setter) {
    return (value) => {
      setter(value)
      setPage(1)
    }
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

  const linkClass = 'font-semibold text-pumpkin'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-white p-1 ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10">
        {PERIODS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => changeFilter(setPeriod)(item.id)}
            className={`rounded-lg py-2 text-sm font-semibold transition ${period === item.id ? 'bg-pumpkin text-white' : 'text-neutral-500 hover:bg-cream dark:hover:bg-charcoal'
              }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
        <Input
          placeholder="Cari pengeluaran..."
          className="pl-11"
          value={search}
          onChange={(e) => changeFilter(setSearch)(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input
          type="date"
          aria-label="Tanggal acuan"
          value={refDate}
          onChange={(e) => changeFilter(setRefDate)(e.target.value)}
        />
        <Select
          aria-label="Kategori"
          value={category}
          onChange={(e) => changeFilter(setCategory)(e.target.value)}
        >
          <option value="">Kategori: Semua</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </Select>
      </div>

      {!data && loading && <PageLoading />}
      {!data && error && <ErrorState onRetry={reload} />}

      {data && (
        <div className={loading ? 'space-y-4 opacity-60 transition-opacity' : 'space-y-4'}>
          <Card className="border-b-4 border-pumpkin/60">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Ringkasan Pengeluaran</p>
            <div className="mt-1 flex items-end justify-between gap-3">
              <p className="text-3xl font-bold">{formatRupiah(data.totalAmount)}</p>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{data.total} transaksi</p>
            </div>
            <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{formatRange(from, to)}</p>
          </Card>

          <section>
            <h2 className="mb-2 font-semibold">Daftar Pengeluaran</h2>
            <Card className="p-4">
              {data.items.length === 0 ? (
                <EmptyState title="Data tidak ditemukan" description="Ubah periode, kategori, atau kata kunci pencarian." />
              ) : (
                <ul className="divide-y divide-black/5 dark:divide-white/10">
                  {data.items.map((item) => (
                    <li key={item.id} className="py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                            {formatDateShort(item.date)}
                            <Badge>{item.category}</Badge>
                          </p>
                          <p className="mt-1 truncate text-xs text-neutral-500 dark:text-neutral-400">{item.merchant}</p>
                        </div>
                        <p className="shrink-0 text-sm font-bold">{formatRupiah(item.amount)}</p>
                      </div>

                      <div className="mt-2 flex items-center gap-3 text-xs">
                        {readOnly ? (
                          <>
                            <span className="text-neutral-500 dark:text-neutral-400">Tercatat oleh {item.createdBy}</span>
                            <Link to={`/laporan/${item.id}`} className={`ml-auto ${linkClass}`}>
                              Detail ›
                            </Link>
                          </>
                        ) : (
                          <>
                            <Link to={`/laporan/${item.id}`} className={linkClass}>
                              Detail
                            </Link>
                            <Divider />
                            <Link to={`/laporan/${item.id}/ubah`} className="font-semibold">
                              Ubah
                            </Link>
                            <Divider />
                            <button type="button" onClick={() => setTarget(item)} className="font-semibold text-danger">
                              Hapus
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </section>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            pageSize={data.pageSize}
            onChange={setPage}
          />

          <Card>
            <h2 className="mb-3 font-semibold">Rekap Kategori</h2>
            {data.byCategory.length === 0 ? (
              <p className="text-sm text-neutral-500 dark:text-neutral-400">Belum ada data pada periode ini.</p>
            ) : (
              <ul className="space-y-3">
                {data.byCategory.map((row) => (
                  <li key={row.category}>
                    <div className="flex justify-between text-sm">
                      <span>{row.category}</span>
                      <span className="font-semibold">{formatRupiah(row.amount)}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-pumpkin"
                        style={{ width: `${(row.amount / data.totalAmount) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className={readOnly ? '' : 'grid grid-cols-2 gap-3'}>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => toast.info('Ekspor PDF akan tersedia di tahap berikutnya')}
            >
              <Download className="h-4 w-4" aria-hidden />
              Ekspor PDF
            </Button>
            {!readOnly && (
              <LinkButton to="/manual">
                <Plus className="h-4 w-4" aria-hidden />
                Pengeluaran
              </LinkButton>
            )}
          </div>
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
            <div className="rounded-xl bg-neutral-100 p-3 dark:bg-white/5">
              <p>{target.id} · {formatDateShort(target.date)}</p>
              <p>{target.category} · {target.merchant}</p>
              <p className="font-bold">{formatRupiah(target.amount)}</p>
            </div>
            <p className="text-danger">Data yang dihapus tidak dapat dikembalikan.</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}