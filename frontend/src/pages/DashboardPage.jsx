import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StreamlitBeranda from '../components/StreamlitBeranda'
import { Card } from '../components/ui/Card'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { formatDateShort, formatRupiah } from '../lib/format'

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

function RingkasanAdmin() {
  const { data, loading, error, reload } = useQuery('beranda-admin', async () => {
    const [ringkasan, daftar] = await Promise.all([
      expenseService.summary(),
      expenseService.list({ pageSize: 10 }),
    ])
    return { ringkasan, terbaru: daftar.items.slice(0, 10) }
  })

  if (loading) return <AdminDashboardLoader />
  if (error || !data) return <ErrorState onRetry={reload} />

  const kartu = [
    { label: 'Pengeluaran bulan ini', value: data.ringkasan.monthTotal },
    { label: 'Pengeluaran minggu ini', value: data.ringkasan.weekTotal },
    { label: 'Pengeluaran hari ini', value: data.ringkasan.todayTotal },
  ]

  return (
    <div className="space-y-4">
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">Ringkasan pengeluaran</h2>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {kartu.map((item) => (
            <Card
              key={item.label}
              className="relative overflow-hidden border-b-[3px] border-b-pumpkin p-4"
            >
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
              <p className="mt-1 text-2xl font-bold">{formatRupiah(item.value)}</p>
            </Card>
          ))}
        </div>
      </section>

      <Card className="p-4 md:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-semibold">Pengeluaran terbaru</h2>
            <span className="rounded-full bg-pumpkin/10 px-2 py-0.5 text-[11px] font-medium text-pumpkin dark:bg-pumpkin/20">
              {data.terbaru.length > 0 ? `${data.terbaru.length} terakhir` : '10 terakhir'}
            </span>
          </div>
          <Link to="/laporan" className="text-xs font-semibold text-pumpkin">Lihat laporan</Link>
        </div>
        {data.terbaru.length === 0 ? (
          <EmptyState title="Belum ada pengeluaran" description="Catat pengeluaran pertama lewat menu Manual." />
        ) : (
          <ul className="divide-y divide-black/5 dark:divide-white/10">
            {data.terbaru.map((row) => (
              <li key={row.id}>
                <Link
                  to={`/laporan/${row.id}`}
                  className="group flex items-center justify-between gap-3 py-2.5 text-sm transition-colors hover:text-pumpkin"
                >
                  <span className="min-w-0 flex-1 truncate">
                    <span className="text-neutral-500 dark:text-neutral-400">{formatDateShort(row.date)}</span>
                    {' · '}
                    <span className="font-semibold text-charcoal transition-colors group-hover:text-pumpkin dark:text-cream">
                      {row.merchant || 'Tanpa nama toko'}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="font-bold">{formatRupiah(row.displayAmount)}</span>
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
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

export default function DashboardPage() {
  const { role } = useAuth()
  const [iframeLoaded, setIframeLoaded] = useState(false)
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    if (!iframeLoaded) return

    // Tunggu sebentar setelah event load agar render awal Streamlit sempat selesai
    const revealTimer = window.setTimeout(() => {
      setShowContent(true)
    }, 1100)

    return () => window.clearTimeout(revealTimer)
  }, [iframeLoaded])

  // Tangkap sinyal siap bila Streamlit mengirim postMessage ke parent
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

  // Fallback keamanan agar overlay tidak pernah nyangkut selamanya
  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => {
      setIframeLoaded(true)
      setShowContent(true)
    }, 7000)

    return () => window.clearTimeout(fallbackTimer)
  }, [])

  const isLoading = !showContent

  // Dashboard analitik (Streamlit) hanya untuk Owner; Admin memakai ringkasan + 10 terbaru.
  if (role !== 'owner') return <RingkasanAdmin />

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

      {/* Wrapper khusus area iframe: ukuran tetap stabil sejak awal + overlay loading di atasnya */}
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
                      state={{ dari: 'beranda' }}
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