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
    </div>
  )
}