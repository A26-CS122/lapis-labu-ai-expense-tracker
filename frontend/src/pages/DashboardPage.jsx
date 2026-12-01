import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb } from 'lucide-react'
import { Badge, Card } from '../components/ui/Card'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, ErrorState, PageLoading } from '../components/ui/Feedback'
import { Select } from '../components/ui/Field'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { USE_MOCK } from '../lib/env'
import {
  currentMonthValue, formatDateLong, formatDateMedium, formatDateShort, formatRangeLong,
  formatRupiah, getMonthOptions, todayISO,
} from '../lib/format'

function StatCard({ label, value }) {
  return (
    <Card className="border-b-4 border-pumpkin/70 p-4">
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-1 whitespace-nowrap text-xl font-bold md:text-lg lg:text-2xl">{value}</p>
    </Card>
  )
}

function WeekChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="mt-4">
        <EmptyState
          title="Belum ada data grafik"
          description="Grafik mingguan akan muncul saat transaksi tercatat."
        />
      </div>
    )
  }

  const max = Math.max(...data.map((day) => day.amount), 1)
  const peak = data.reduce((best, day) => (day.amount > best.amount ? day : best), data[0])

  return (
    <div className="mt-4" role="img" aria-label="Grafik pengeluaran satu minggu">
      <div className="relative h-36">
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
          {[0, 1, 2].map((line) => (
            <div key={line} className="border-t border-black/5 dark:border-white/10" />
          ))}
        </div>
        <div className="relative flex h-full items-end justify-between gap-3 px-2">
          {data.map((day) => {
            const isPeak = day.date === peak.date && day.amount > 0
            return (
              <div key={day.date} className="flex h-full flex-1 items-end justify-center">
                <div
                  title={formatRupiah(day.amount)}
                  className={`w-full max-w-12 rounded-t-md transition-all duration-300 ${isPeak ? 'bg-leaf' : 'bg-pumpkin'}`}
                  style={{ height: `${Math.max((day.amount / max) * 100, 3)}%` }}
                />
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-2 flex justify-between gap-3 px-2">
        {data.map((day) => {
          const isPeak = day.date === peak.date && day.amount > 0
          return (
            <span
              key={day.date}
              className={`flex-1 text-center text-[11px] transition-colors duration-200 ${isPeak ? 'font-bold text-leaf' : 'text-neutral-500 dark:text-neutral-400'
                }`}
            >
              {day.label}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [month, setMonth] = useState(currentMonthValue)
  const { data, loading, error, reload } = useQuery(`dashboard|${month}`, () =>
    expenseService.summary(month),
  )

  if (!data && loading) return <PageLoading />
  if (!data && error) return <ErrorState onRetry={reload} />

  return (
    <div
      aria-busy={loading}
      className={
        loading
          ? 'pointer-events-none space-y-4 opacity-60 transition-opacity duration-200'
          : 'space-y-4 opacity-100 transition-opacity duration-200'
      }
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Ringkasan Pengeluaran</h2>
        <div className="hidden w-44 md:block">
          <Select aria-label="Pilih bulan" value={month} onChange={(e) => setMonth(e.target.value)}>
            {getMonthOptions(6).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Mobile: kartu bulan besar + 2 kartu kecil */}
      <div className="space-y-3 md:hidden">
        <Card className="border-b-4 border-pumpkin/70">
          <div className="flex items-center justify-between">
            <p className="text-sm text-neutral-500 dark:text-neutral-400">{data.monthLabel}</p>
            <Badge>Bulanan</Badge>
          </div>
          <p className="mt-1 text-3xl font-bold">{formatRupiah(data.monthTotal)}</p>
        </Card>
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
      </div>

      {/* Desktop / tablet: 4 kartu */}
      <div className="hidden grid-cols-4 gap-3 md:grid">
        <StatCard label="Bulan ini" value={formatRupiah(data.monthTotal)} />
        <StatCard label="Hari ini" value={formatRupiah(data.todayTotal)} />
        <StatCard label="Minggu ini" value={formatRupiah(data.weekTotal)} />
        <StatCard label="Transaksi bulan ini" value={`${data.monthCount} transaksi`} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Grafik Pengeluaran</h2>
            <span className="whitespace-nowrap text-xs text-neutral-500 dark:text-neutral-400">
              <span className="md:hidden">7 Hari Terakhir</span>
              <span className="hidden md:inline">{formatRangeLong(data.weekRange.from, data.weekRange.to)}</span>
            </span>
          </div>
          <WeekChart data={data.chart} />
        </Card>

        <div className="flex flex-col rounded-2xl border border-leaf/30 bg-leaf/10 p-4 sm:p-5">
          <h2 className="flex items-center gap-2 font-semibold text-leaf">
            <Lightbulb className="h-4 w-4" aria-hidden />
            Rekomendasi
          </h2>
          {data.topCategory ? (
            <>
              <p className="mt-3 hidden font-bold md:block">
                {data.topCategory.category}: {formatRupiah(data.topCategory.amount)}
              </p>
              <p className="mt-1.5 text-[11px] leading-[1.35] text-neutral-600 dark:text-neutral-300 sm:mt-2 sm:text-sm sm:leading-normal md:mt-1">
                Biaya {data.topCategory.category.toLowerCase()} paling besar. Bandingkan harga pemasok
                sebelum belanja berikutnya.
              </p>
            </>
          ) : (
            <p className="mt-1.5 text-[11px] leading-[1.35] text-neutral-600 dark:text-neutral-300 sm:mt-2 sm:text-sm sm:leading-normal">
              Belum ada pengeluaran pada bulan ini.
            </p>
          )}
          <div className="mt-auto hidden pt-4 md:block">
            <LinkButton to="/laporan" variant="secondary" className="w-full">
              Lihat Laporan
            </LinkButton>
          </div>
        </div>
      </div>

      <h2 className="font-semibold md:hidden">Pengeluaran Terbaru</h2>
      <Card>
        <h2 className="mb-2 hidden font-semibold md:block">Pengeluaran Terbaru</h2>
        {data.recent.length === 0 ? (
          <EmptyState
            title="Belum ada pengeluaran"
            description="Catat pengeluaran pertama pada periode ini agar muncul di sini."
          />
        ) : (
          <ul className="divide-y divide-black/5 dark:divide-white/10">
            {data.recent.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/laporan/${item.id}`}
                  className="flex items-center gap-2 rounded-lg py-3 text-sm transition hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <span className="shrink-0 whitespace-nowrap text-neutral-500 dark:text-neutral-400 md:hidden">
                    {formatDateShort(item.date)}
                  </span>
                  <span className="text-neutral-300 md:hidden" aria-hidden>•</span>
                  <span className="hidden w-24 shrink-0 whitespace-nowrap text-neutral-500 dark:text-neutral-400 md:inline">
                    {formatDateMedium(item.date)}
                  </span>
                  <Badge tone="gray">
                    <span className="capitalize md:normal-case">{item.itemCount} barang</span>
                  </Badge>
                  {item.isNew && <Badge tone="green">Baru</Badge>}
                  <span className="hidden min-w-0 flex-1 truncate pl-2 font-semibold md:block">{item.merchant}</span>
                  <span className="ml-auto shrink-0 whitespace-nowrap font-bold">{formatRupiah(item.amount)}</span>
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
    </div>
  )
}