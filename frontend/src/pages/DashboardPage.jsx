import { useEffect, useState } from 'react'
import StreamlitBeranda from '../components/StreamlitBeranda'

function IframeLoadingOverlay({ visible }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat dashboard analitik"
      className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-2xl bg-cream/90 backdrop-blur-[2px] transition-opacity duration-300 dark:bg-charcoal/90 ${
        visible ? 'opacity-100' : 'pointer-events-none opacity-0'
      }`}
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
          Memuat dashboard analitik...
        </p>
        <p className="mt-0.5 text-[11px] text-neutral-500 dark:text-neutral-400">
          Menyiapkan data & grafik Streamlit
        </p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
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