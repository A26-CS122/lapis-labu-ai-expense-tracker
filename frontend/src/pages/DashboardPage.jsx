import { Link } from 'react-router-dom'
import { Lightbulb } from 'lucide-react'
import { Badge, Card } from '../components/ui/Card'
import { EmptyState, ErrorState, PageLoading } from '../components/ui/Feedback'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { USE_MOCK } from '../lib/env'
import { formatDateLong, formatDateShort, formatRupiah, todayISO } from '../lib/format'

function BarChart({ data }) {
  const max = Math.max(...data.map((day) => day.amount), 1)
  const peak = data.reduce((best, day) => (day.amount > best.amount ? day : best), data[0])

  return (
    <div className="mt-4 flex items-end justify-between gap-2" role="img" aria-label="Grafik pengeluaran 7 hari terakhir">
      {data.map((day) => {
        const isPeak = day.date === peak.date && day.amount > 0
        return (
          <div key={day.date} className="flex flex-1 flex-col items-center gap-2">
            <div className="flex h-32 w-full items-end">
              <div
                title={formatRupiah(day.amount)}
                className={`w-full rounded-t-md ${isPeak ? 'bg-leaf' : 'bg-pumpkin/80'}`}
                style={{ height: `${Math.max((day.amount / max) * 100, 3)}%` }}
              />
            </div>
            <span className={`text-[11px] ${isPeak ? 'font-bold text-leaf' : 'text-neutral-500 dark:text-neutral-400'}`}>
              {day.label}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export default function DashboardPage() {
  const { data, loading, error, reload } = useQuery('dashboard', () => expenseService.summary())

  if (!data && loading) return <PageLoading />
  if (!data && error) return <ErrorState onRetry={reload} />

  const recommendation = data.topCategory
    ? `Biaya ${data.topCategory.category.toLowerCase()} paling besar. Bandingkan harga pemasok sebelum belanja berikutnya.`
    : 'Belum ada pengeluaran bulan ini. Rekomendasi muncul setelah ada data.'

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <section>
          <h2 className="mb-2 text-sm font-semibold">Ringkasan Pengeluaran</h2>
          <Card className="border-b-4 border-pumpkin/60">
            <div className="flex items-center justify-between">
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{data.monthLabel}</p>
              <Badge>Bulanan</Badge>
            </div>
            <p className="mt-1 text-3xl font-bold">{formatRupiah(data.monthTotal)}</p>
          </Card>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Hari ini</p>
            <p className="mt-1 text-lg font-bold">{formatRupiah(data.todayTotal)}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Minggu ini</p>
            <p className="mt-1 text-lg font-bold">{formatRupiah(data.weekTotal)}</p>
          </Card>
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Grafik Pengeluaran</h2>
            <span className="text-xs text-neutral-500 dark:text-neutral-400">7 Hari Terakhir</span>
          </div>
          <BarChart data={data.last7} />
        </Card>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-leaf/30 bg-leaf/10 p-5">
          <h2 className="flex items-center gap-2 font-semibold text-leaf">
            <Lightbulb className="h-4 w-4" aria-hidden />
            Rekomendasi
          </h2>
          <p className="mt-2 text-sm">{recommendation}</p>
        </div>

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">Pengeluaran Terbaru</h2>
            <Link to="/laporan" className="text-xs font-semibold text-pumpkin">
              Lihat semua ›
            </Link>
          </div>
          <Card className="p-4">
            {data.recent.length === 0 ? (
              <EmptyState title="Belum ada pengeluaran" />
            ) : (
              <ul className="divide-y divide-black/5 dark:divide-white/10">
                {data.recent.map((item) => (
                  <li key={item.id}>
                    <Link to={`/laporan/${item.id}`} className="flex items-center justify-between gap-3 py-3">
                      <span className="flex items-center gap-2 text-sm">
                        <span>{formatDateShort(item.date)}</span>
                        <Badge>{item.category}</Badge>
                      </span>
                      <span className="text-sm font-bold">{formatRupiah(item.amount)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {USE_MOCK && (
              <p className="mt-2 border-t border-black/5 pt-2 text-[11px] text-neutral-400 dark:border-white/10">
                Contoh data · {formatDateLong(todayISO())}
              </p>
            )}
          </Card>
        </section>
      </div>
    </div>
  )
}