import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, RotateCcw } from 'lucide-react'
import { Badge, Card } from '../components/ui/Card'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
import { DropdownSelect } from '../components/ui/Field'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { USE_MOCK } from '../lib/env'
import {
  addDays, currentMonthValue, dayLabel, formatDateLong, formatDateMedium,
  formatDateShort, formatRangeLong, formatRupiah, getMonthOptions, monthLabel,
  monthRange, todayISO,
} from '../lib/format'

function StatCard({ label, value }) {
  return (
    <Card className="border-b-4 border-pumpkin/70 p-4">
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-1 whitespace-nowrap text-xl font-bold md:text-lg lg:text-2xl">{value}</p>
    </Card>
  )
}

function DashboardLoader() {
  return (
    <div
      role="status"
      aria-label="Memuat ringkasan pengeluaran"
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
        Memuat ringkasan...
      </p>
    </div>
  )
}

function MonthFilterSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat data bulan terpilih"
      className="animate-pulse space-y-4"
    >
      {/* Mobile skeleton */}
      <div className="space-y-3 md:hidden">
        <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card">
          <div className="flex items-center justify-between">
            <div className="h-4 w-28 rounded bg-neutral-200 dark:bg-white/10" />
            <div className="h-5 w-16 rounded-full bg-neutral-200 dark:bg-white/10" />
          </div>
          <div className="mt-2.5 h-8 w-44 rounded-lg bg-neutral-200 dark:bg-white/10" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[0, 1].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card"
            >
              <div className="h-3 w-16 rounded bg-neutral-200 dark:bg-white/10" />
              <div className="mt-2 h-6 w-24 rounded bg-neutral-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      </div>

      {/* Desktop skeleton */}
      <div className="hidden grid-cols-4 gap-3 md:grid">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border-b-4 border-pumpkin/30 bg-white p-4 dark:bg-charcoal-card"
          >
            <div className="h-3 w-24 rounded bg-neutral-200 dark:bg-white/10" />
            <div className="mt-2.5 h-7 w-32 rounded-lg bg-neutral-200 dark:bg-white/10" />
          </div>
        ))}
      </div>

      {/* Grafik & Rekomendasi skeleton */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card sm:p-5">
          <div className="flex items-center justify-between">
            <div className="h-4 w-36 rounded bg-neutral-200 dark:bg-white/10" />
            <div className="h-3 w-24 rounded bg-neutral-200 dark:bg-white/10" />
          </div>
          <div className="mt-5 flex h-36 items-end justify-between gap-2 px-1 sm:gap-3 sm:px-2">
            {[45, 70, 35, 85, 55, 95, 60].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t-md bg-neutral-200 dark:bg-white/10"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-2.5 flex justify-between gap-2 px-1 sm:gap-3 sm:px-2">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-3 flex-1 rounded bg-neutral-200 dark:bg-white/10" />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-leaf/25 bg-leaf/10 p-4 sm:p-5">
          <div className="h-4 w-28 rounded bg-leaf/25" />
          <div className="mt-3 h-4 w-40 rounded bg-leaf/20" />
          <div className="mt-2 h-3 w-full rounded bg-leaf/15" />
          <div className="mt-1.5 h-3 w-4/5 rounded bg-leaf/15" />
          <div className="mt-6 hidden h-9 w-full rounded-xl bg-leaf/20 md:block" />
        </div>
      </div>

      {/* Pengeluaran Terbaru skeleton */}
      <div className="rounded-2xl border border-black/5 bg-white p-4 dark:border-white/10 dark:bg-charcoal-card sm:p-5">
        <div className="mb-3 h-4 w-40 rounded bg-neutral-200 dark:bg-white/10" />
        <div className="divide-y divide-black/5 dark:divide-white/10">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-2.5">
                <div className="h-3.5 w-20 rounded bg-neutral-200 dark:bg-white/10" />
                <div className="h-5 w-16 rounded-full bg-neutral-200 dark:bg-white/10" />
                <div className="hidden h-3.5 w-32 rounded bg-neutral-200 dark:bg-white/10 md:block" />
              </div>
              <div className="h-4 w-24 rounded bg-neutral-200 dark:bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    </div>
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

  const max = Math.max(...data.map((day) => Number(day.amount) || 0), 0)
  const peak = data.reduce(
    (best, day) => ((Number(day.amount) || 0) > (Number(best.amount) || 0) ? day : best),
    data[0],
  )

  return (
    <div className="mt-4" role="img" aria-label="Grafik pengeluaran">
      <div className="relative h-36">
        <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
          {[0, 1, 2].map((line) => (
            <div key={line} className="border-t border-black/5 dark:border-white/10" />
          ))}
        </div>
        <div className="relative flex h-full items-end justify-between gap-2 px-1 sm:gap-3 sm:px-2">
          {data.map((day) => {
            const amount = Number(day.amount) || 0
            const hasAmount = amount > 0
            const isPeak = hasAmount && day.date === peak.date
            const heightPercent = hasAmount && max > 0 ? Math.max((amount / max) * 100, 8) : 0

            return (
              <div key={day.date} className="flex h-full flex-1 items-end justify-center">
                <div
                  title={`${day.label} (${day.date}): ${formatRupiah(amount)}`}
                  className={`w-full max-w-12 rounded-t-md transition-all duration-300 ${!hasAmount ? 'h-0' : isPeak ? 'bg-leaf' : 'bg-pumpkin'
                    }`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
            )
          })}
        </div>
      </div>
      <div className="mt-2 flex justify-between gap-2 px-1 sm:gap-3 sm:px-2">
        {data.map((day) => {
          const amount = Number(day.amount) || 0
          const isPeak = amount > 0 && day.date === peak.date
          return (
            <span
              key={day.date}
              className={`flex-1 truncate text-center text-[10px] transition-colors duration-200 sm:text-[11px] ${isPeak ? 'font-bold text-leaf' : 'text-neutral-500 dark:text-neutral-400'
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

async function loadDashboardByMonth(month) {
  const activeMonth = currentMonthValue()
  const summary = await expenseService.summary(month)

  if (month === activeMonth) {
    return {
      ...summary,
      chartLabel: '7 Hari Terakhir',
    }
  }

  const range = monthRange(month)
  const listRes = await expenseService.list({
    from: range.from,
    to: range.to,
    page: 1,
    pageSize: 100,
  })

  const items = Array.isArray(listRes.items) ? listRes.items : []
  const sumByDate = items.reduce((acc, row) => {
    const key = row.date
    acc[key] = (acc[key] || 0) + Number(row.displayAmount ?? row.amount ?? 0)
    return acc
  }, {})

  const sortedDates = Object.keys(sumByDate).sort()
  const chartDates =
    sortedDates.length > 0
      ? sortedDates.slice(-7)
      : Array.from({ length: 7 }, (_, i) => addDays(range.to, i - 6))

  const chart = chartDates.map((date) => ({
    date,
    label: sortedDates.length > 0 ? formatDateShort(date) : dayLabel(date),
    amount: sumByDate[date] || 0,
  }))

  const topCat = Array.isArray(listRes.byCategory)
    ? listRes.byCategory.reduce(
      (best, c) => ((Number(c.amount) || 0) > (Number(best.amount) || 0) ? c : best),
      { category: null, amount: 0 },
    )
    : null

  return {
    ...summary,
    month,
    monthLabel: monthLabel(range.from),
    monthTotal: Number(listRes.totalAmount ?? 0),
    monthCount: Number(listRes.totalTransactions ?? listRes.total ?? items.length),
    weekRange: { from: range.from, to: range.to },
    chart,
    chartLabel: formatRangeLong(range.from, range.to),
    topCategory: topCat && Number(topCat.amount) > 0 ? topCat : null,
    recent: items.slice(0, 3).map((r) => ({
      ...r,
      isNew: false,
    })),
  }
}

export default function DashboardPage() {
  const activeMonth = currentMonthValue()
  const [month, setMonth] = useState(activeMonth)
  const [filteringMonth, setFilteringMonth] = useState(false)
  const { data, loading, error, reload } = useQuery(`dashboard|${month}`, () =>
    loadDashboardByMonth(month),
  )

  const isFilteringMonth = Boolean(data) && loading && filteringMonth
  const canResetMonth = month !== activeMonth

  function handleSelectMonth(nextMonth) {
    setFilteringMonth(true)
    setMonth(nextMonth)
  }

  function handleResetMonth() {
    if (!canResetMonth) return
    setFilteringMonth(true)
    setMonth(activeMonth)
  }

  if (!data && loading) return <DashboardLoader />
  if (!data && error) {
    return (
      <div className="flex min-h-[calc(100dvh-13rem)] w-full items-center justify-center md:min-h-[calc(100dvh-9rem)]">
        <ErrorState onRetry={reload} />
      </div>
    )
  }

  const monthOptions = getMonthOptions(6)

  return (
    <div
      aria-busy={loading}
      className={
        loading && !isFilteringMonth
          ? 'pointer-events-none space-y-4 opacity-60 transition-opacity duration-200'
          : 'space-y-4 opacity-100 transition-opacity duration-200'
      }
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-semibold">Ringkasan Pengeluaran</h2>
        <div className="hidden items-center gap-2 md:flex">
          {canResetMonth && (
            <button
              type="button"
              onClick={handleResetMonth}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pumpkin/30 bg-pumpkin/10 px-3 py-2 text-xs font-semibold text-pumpkin transition hover:bg-pumpkin/20"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Reset Filter
            </button>
          )}
          <div className="w-48">
            <DropdownSelect
              aria-label="Pilih bulan"
              value={month}
              options={monthOptions}
              onChange={(e) => handleSelectMonth(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Mobile: filter bulan di atas */}
      <div className="flex items-center gap-2 md:hidden">
        <div className="flex-1">
          <DropdownSelect
            aria-label="Filter bulan"
            value={month}
            options={monthOptions}
            onChange={(e) => handleSelectMonth(e.target.value)}
          />
        </div>
        {canResetMonth && (
          <button
            type="button"
            onClick={handleResetMonth}
            aria-label="Reset Filter"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-pumpkin/30 bg-pumpkin/10 px-3 py-3 text-xs font-semibold text-pumpkin transition hover:bg-pumpkin/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Reset
          </button>
        )}
      </div>

      {isFilteringMonth ? (
        <MonthFilterSkeleton />
      ) : (
        <>
          {/* Mobile: kartu bulanan + 2 kartu kecil */}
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
                  {data.chartLabel || '7 Hari Terakhir'}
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
        </>
      )}
    </div>
  )
}