import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Lightbulb, RotateCcw } from 'lucide-react'
import StreamlitBeranda from '../components/StreamlitBeranda'
import { Badge, Card } from '../components/ui/Card'
import { LinkButton } from '../components/ui/Button'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
import { DropdownSelect } from '../components/ui/Field'
import { useAuth } from '../context/AuthContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { USE_MOCK } from '../lib/env'
import {
  addDays,
  currentMonthValue,
  dayLabel,
  formatDateLong,
  formatDateMedium,
  formatDateShort,
  formatRangeLong,
  formatRupiah,
  getMonthOptions,
  monthLabel,
  monthRange,
  todayISO,
} from '../lib/format'

function DashboardLoadingVisual({ label = 'Memuat dashboard...', sublabel = 'Menyiapkan data analitik' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="flex flex-col items-center justify-center gap-3"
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
      <div className="text-center">
        <p className="text-xs font-semibold tracking-wide text-neutral-700 dark:text-neutral-200">
          {label}
        </p>
        <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          {sublabel}
        </p>
      </div>
    </div>
  )
}

function AdminDashboardLoader() {
  return (
    <div className="flex min-h-96 w-full items-center justify-center rounded-2xl bg-cream/90 px-4 py-10 backdrop-blur-[2px] dark:bg-charcoal/90 md:min-h-136">
      <DashboardLoadingVisual
        label="Memuat ringkasan pengeluaran..."
        sublabel="Menyiapkan data transaksi & pengeluaran terbaru"
      />
    </div>
  )
}

function IframeLoadingOverlay({ visible }) {
  return (
    <div
      className={`absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-cream/90 backdrop-blur-[2px] transition-opacity duration-300 dark:bg-charcoal/90 ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
    >
      <DashboardLoadingVisual
        label="Memuat dashboard analitik..."
        sublabel="Menyiapkan data & grafik Streamlit"
      />
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <Card className="relative overflow-hidden border-b-[3px] border-b-pumpkin p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
      <p className="mt-1 whitespace-nowrap text-xl font-bold md:text-lg lg:text-2xl">{value}</p>
    </Card>
  )
}

function MonthFilterSkeleton() {
  return (
    <div
      role="status"
      aria-label="Memuat data bulan terpilih"
      className="animate-pulse space-y-4"
    >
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

      <div className="hidden grid-cols-4 gap-3 md:grid">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-2xl border-b-[3px] border-b-pumpkin/30 bg-white p-4 dark:bg-charcoal-card"
          >
            <div className="h-3 w-24 rounded bg-neutral-200 dark:bg-white/10" />
            <div className="mt-2.5 h-7 w-32 rounded-lg bg-neutral-200 dark:bg-white/10" />
          </div>
        ))}
      </div>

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
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setAnimated(true))
    return () => window.cancelAnimationFrame(raf)
  }, [data])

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
          {data.map((day, idx) => {
            const amount = Number(day.amount) || 0
            const hasAmount = amount > 0
            const isPeak = hasAmount && day.date === peak.date
            const targetHeight = hasAmount && max > 0 ? Math.max((amount / max) * 100, 8) : 0

            return (
              <div key={day.date} className="flex h-full flex-1 items-end justify-center">
                <div
                  title={`${day.label} (${day.date}): ${formatRupiah(amount)}`}
                  style={{
                    height: animated ? `${targetHeight}%` : '0%',
                    transitionDelay: `${idx * 45}ms`,
                  }}
                  className={`w-full max-w-12 rounded-t-md transition-all duration-500 ease-out hover:brightness-105 ${!hasAmount ? 'h-0' : isPeak ? 'bg-leaf' : 'bg-pumpkin'
                    }`}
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
  const [summary, latestList] = await Promise.all([
    expenseService.summary(month),
    expenseService.list({ page: 1, pageSize: 10 }),
  ])

  const fallbackRecent = Array.isArray(latestList.items) ? latestList.items.slice(0, 10) : []

  if (month === activeMonth) {
    return {
      ...summary,
      chartLabel: '7 Hari Terakhir',
      recent:
        Array.isArray(summary.recent) && summary.recent.length > 0
          ? summary.recent.slice(0, 10)
          : fallbackRecent,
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
    recent: items.slice(0, 10).map((r) => ({
      ...r,
      isNew: false,
    })),
  }
}

function RingkasanAdmin() {
  const activeMonth = currentMonthValue()
  const [month, setMonth] = useState(activeMonth)
  const [filteringMonth, setFilteringMonth] = useState(false)
  const { data, loading, error, reload } = useQuery(`beranda-admin|${month}`, () =>
    loadDashboardByMonth(month),
  )

  const isFilteringMonth = Boolean(data) && loading && filteringMonth
  const canResetMonth = month !== activeMonth
  const monthOptions = getMonthOptions(6)

  function handleSelectMonth(nextMonth) {
    setFilteringMonth(true)
    setMonth(nextMonth)
  }

  function handleResetMonth() {
    if (!canResetMonth) return
    setFilteringMonth(true)
    setMonth(activeMonth)
  }

  if (!data && loading) return <AdminDashboardLoader />
  if (!data && error) {
    return (
      <div className="flex min-h-96 w-full items-center justify-center md:min-h-136">
        <ErrorState onRetry={reload} />
      </div>
    )
  }

  const recentItems = Array.isArray(data.recent) ? data.recent : []
  const kartu = [
    { label: 'Pengeluaran bulan ini', value: data.monthTotal },
    { label: 'Pengeluaran minggu ini', value: data.weekTotal },
    { label: 'Pengeluaran hari ini', value: data.todayTotal },
  ]

  return (
    <div
      aria-busy={loading}
      className={
        loading && !isFilteringMonth
          ? 'pointer-events-none space-y-4 opacity-60 transition-opacity duration-200'
          : 'space-y-4 opacity-100 transition-opacity duration-200'
      }
    >
      <style>{`
        @keyframes adminFadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="flex animate-[adminFadeSlideUp_0.25s_ease-out_both] items-center justify-between gap-3">
        <h2 className="font-semibold">Ringkasan pengeluaran</h2>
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
      <div className="flex animate-[adminFadeSlideUp_0.28s_ease-out_both] items-center gap-2 md:hidden">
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
          <div className="animate-[adminFadeSlideUp_0.32s_ease-out_0.04s_both] space-y-3 md:hidden">
            <Card className="relative overflow-hidden border-b-[3px] border-b-pumpkin p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-center justify-between">
                <p className="text-sm text-neutral-500 dark:text-neutral-400">{data.monthLabel}</p>
                <Badge>Bulanan</Badge>
              </div>
              <p className="mt-1 text-3xl font-bold">{formatRupiah(data.monthTotal)}</p>
            </Card>
            <div className="grid grid-cols-2 gap-3">
              <Card className="relative overflow-hidden border-b-[3px] border-b-pumpkin p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Hari ini</p>
                <p className="mt-1 text-lg font-bold">{formatRupiah(data.todayTotal)}</p>
              </Card>
              <Card className="relative overflow-hidden border-b-[3px] border-b-pumpkin p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-xs text-neutral-500 dark:text-neutral-400">Minggu ini</p>
                <p className="mt-1 text-lg font-bold">{formatRupiah(data.weekTotal)}</p>
              </Card>
            </div>
          </div>

          {/* Desktop / tablet: 3 kartu ringkasan */}
          <div className="hidden animate-[adminFadeSlideUp_0.32s_ease-out_0.04s_both] grid-cols-3 gap-3 md:grid">
            {kartu.map((item) => (
              <StatCard key={item.label} label={item.label} value={formatRupiah(item.value)} />
            ))}
          </div>

          <div className="grid animate-[adminFadeSlideUp_0.38s_ease-out_0.1s_both] grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
            <Card className="transition-shadow duration-200 hover:shadow-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">Grafik Pengeluaran</h2>
                <span className="whitespace-nowrap text-xs text-neutral-500 dark:text-neutral-400">
                  {data.chartLabel || '7 Hari Terakhir'}
                </span>
              </div>
              <WeekChart data={data.chart} />
            </Card>

            <div className="flex flex-col rounded-2xl border border-leaf/30 bg-leaf/10 p-4 transition-all duration-200 hover:border-leaf/45 hover:shadow-sm sm:p-5">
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

          <Card className="animate-[adminFadeSlideUp_0.44s_ease-out_0.16s_both] p-4 transition-shadow duration-200 hover:shadow-md md:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">Pengeluaran terbaru</h2>
                <span className="rounded-full bg-pumpkin/10 px-2 py-0.5 text-[11px] font-medium text-pumpkin dark:bg-pumpkin/20">
                  {recentItems.length > 0 ? `${recentItems.length} terakhir` : '10 terakhir'}
                </span>
              </div>
              <Link to="/laporan" className="text-xs font-semibold text-pumpkin">Lihat laporan</Link>
            </div>
            {recentItems.length === 0 ? (
              <EmptyState
                title="Belum ada pengeluaran"
                description="Catat pengeluaran pertama lewat menu Manual."
              />
            ) : (
              <ul className="divide-y divide-black/5 dark:divide-white/10">
                {recentItems.map((item) => {
                  const amountValue = item.displayAmount ?? item.amount ?? 0
                  return (
                    <li key={item.id}>
                      <Link
                        to={`/laporan/${item.id}?from=beranda`}
                        state={{ dari: 'beranda' }}
                        className="group flex items-center gap-2 rounded-lg py-2.5 text-sm transition hover:bg-black/5 hover:text-pumpkin dark:hover:bg-white/5"
                      >
                        <span className="shrink-0 whitespace-nowrap text-neutral-500 dark:text-neutral-400 md:hidden">
                          {formatDateShort(item.date)}
                        </span>
                        <span className="text-neutral-300 md:hidden" aria-hidden>•</span>
                        <span className="hidden w-24 shrink-0 whitespace-nowrap text-neutral-500 dark:text-neutral-400 md:inline">
                          {formatDateMedium(item.date)}
                        </span>
                        {item.itemCount != null && (
                          <Badge tone="gray">
                            <span className="capitalize md:normal-case">{item.itemCount} barang</span>
                          </Badge>
                        )}
                        {item.isNew && <Badge tone="green">Baru</Badge>}
                        <span className="min-w-0 flex-1 truncate font-semibold text-charcoal transition-colors group-hover:text-pumpkin dark:text-cream">
                          {item.merchant || 'Tanpa nama toko'}
                        </span>
                        <span className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap font-bold">
                          <span>{formatRupiah(amountValue)}</span>
                          <svg
                            viewBox="0 0 20 20"
                            fill="none"
                            aria-hidden="true"
                            className="h-4 w-4 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-pumpkin dark:text-neutral-500"
                          >
                            <path
                              d="M7.5 4.5L13 10L7.5 15.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </span>
                      </Link>
                    </li>
                  )
                })}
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

export default function DashboardPage() {
  const { role } = useAuth()
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    if (!iframeLoaded) return

    const revealTimer = window.setTimeout(() => {
      setShowContent(true)
    }, 1100)

    return () => window.clearTimeout(revealTimer)
  }, [iframeLoaded])

  useEffect(() => {
    function handleMessage(event) {
      const data = event?.data
      if (
        data &&
        typeof data === 'object' &&
        (data.type === 'lapislabu:ready' || data.type === 'streamlit:render')
      ) {
        setIframeLoaded(true)
        setShowContent(true)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setIframeLoaded(true)
      setShowContent(true)
    }, 7000)

    return () => window.clearTimeout(fallbackTimer)
  }, [])

  const isLoading = !showContent

  if (role === 'owner') {
    return (
      <div className="min-w-0">
        <style>{`
          @keyframes fadeSlideUp {
            from {
              opacity: 0;
              transform: translateY(8px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}</style>

        <div className="relative w-full overflow-hidden rounded-2xl">
          <IframeLoadingOverlay visible={isLoading} />

          <div className={showContent ? 'animate-[fadeSlideUp_0.35s_ease-out_both]' : ''}>
            <StreamlitBeranda
              title="Dashboard Lapis Labu"
              onLoad={() => setIframeLoaded(true)}
              className="block w-full max-w-full overflow-hidden border-0 h-[clamp(480px,calc(100dvh-10rem),900px)] md:h-[clamp(560px,calc(100dvh-7.25rem),900px)]"
            />
          </div>
        </div>
      </div>
    )
  }

  return <RingkasanAdmin />
}