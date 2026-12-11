import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  CircleAlert,
  CircleCheck,
  Download,
  FileText,
  Info,
  Pencil,
  Trash2,
  TriangleAlert,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'
import { firstName, formatBytes, formatDateLong, formatRupiah } from '../lib/format'
import Button, { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/Feedback'

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2 text-sm">
      <span className="text-neutral-500 dark:text-neutral-400">{label}</span>
      <span className="text-right font-semibold">{children}</span>
    </div>
  )
}

function DetailLoader() {
  return (
    <div
      role="status"
      aria-label="Memuat detail pengeluaran"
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
        Memuat detail pengeluaran...
      </p>
    </div>
  )
}

export default function ExpenseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  // Asal halaman detail menentukan tombol kembali (Beranda atau Laporan + filter).
  // Asal halaman: ?from=beranda (tahan refresh) atau state router; nilai lain diabaikan.
  const sisaQuery = new URLSearchParams(location.search)
  const parameterAsal = sisaQuery.get('from')
  const dariBeranda = parameterAsal === 'beranda' || location.state?.dari === 'beranda'
  // 'from' juga nama parameter filter tanggal, jadi hanya dibuang bila isinya 'beranda'.
  if (parameterAsal === 'beranda') sisaQuery.delete('from')
  const filterLaporan = sisaQuery.toString()
  const kembali = dariBeranda ? '/' : `/laporan${filterLaporan ? `?${filterLaporan}` : ''}`
  const labelKembali = dariBeranda ? 'Kembali ke Beranda' : 'Kembali ke Laporan'
  const detailPath = `/laporan/${id}${location.search}`
  const { role } = useAuth()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [blobState, setBlobState] = useState({ key: '', url: '' })
  const { data, loading, error } = useQuery(`expense-${id}`, () => expenseService.get(id))

  const receiptName = data?.receipt?.name || ''
  const existingPreview = data?.receipt?.preview || ''
  const blobKey = `${id}|${receiptName}|${existingPreview}`
  const blobPreview = blobState.key === blobKey ? blobState.url : ''

  useEffect(() => {
    let active = true
    let createdUrl = ''

    async function loadLampiran() {
      if (!receiptName || USE_MOCK || existingPreview) return
      try {
        const res = await api.get(`/expenses/${id}/lampiran`, { responseType: 'blob' })
        createdUrl = URL.createObjectURL(res.data)
        if (active) setBlobState({ key: blobKey, url: createdUrl })
      } catch {
        if (active) setBlobState({ key: blobKey, url: '' })
      }
    }

    loadLampiran()
    return () => {
      active = false
      if (createdUrl) URL.revokeObjectURL(createdUrl)
    }
  }, [id, receiptName, existingPreview, blobKey])

  const receipt = data?.receipt ? { ...data.receipt, preview: existingPreview || blobPreview } : null
  const extension = receipt ? receipt.name.split('.').pop().toUpperCase() : ''
  const verified = receipt && data?.source === 'Pindai Nota'

  async function handleDownload(e) {
    if (!receipt) return
    if (USE_MOCK && receipt.preview) return

    e.preventDefault()
    if (downloading) return
    setDownloading(true)
    try {
      const res = await api.get(`/expenses/${id}/lampiran`, {
        params: { unduh: 1 },
        responseType: 'blob',
      })
      const url = URL.createObjectURL(res.data)
      const link = document.createElement('a')
      link.href = url
      link.download = receipt.name || `nota-${id}.jpg`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      toast.error('Gagal mengunduh lampiran nota')
    } finally {
      setDownloading(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await expenseService.remove(id)
      toast.success('Pengeluaran berhasil dihapus')
      navigate(kembali)
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Gagal menghapus, coba lagi'
      toast.error(msg)
      setDeleting(false)
    }
  }

  if (loading) return <DetailLoader />
  if (error || !data) {
    return (
      <div className="animate-[fadeSlideUp_0.3s_ease-out_both]">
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
        <EmptyState
          title="Data tidak ditemukan"
          description="Pengeluaran ini mungkin sudah dihapus."
          action={<LinkButton to={kembali} variant="secondary">{labelKembali}</LinkButton>}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes fadeSlideUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>

      <div className="animate-[fadeSlideUp_0.2s_ease-out_both]">
        <LinkButton to={kembali} variant="secondary" className="w-full px-3 py-2 text-xs md:w-auto">
          ‹ {labelKembali}
        </LinkButton>
      </div>

      {/* Mobile: satu kolom berurutan. Layar lebar: nota di kolom kanan */}
      <div className="flex flex-col gap-4 xl:grid xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <Card className="animate-[fadeSlideUp_0.28s_ease-out_both] xl:col-start-1">
          <div className="flex items-center justify-between">
            <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">{data.id}</p>
            <Badge tone="gray">ID Pengeluaran</Badge>
          </div>
          <p className="mt-2 border-b-2 border-pumpkin/70 pb-3 text-3xl font-bold md:font-mono md:text-4xl">
            {formatRupiah(data.amount)}
          </p>
          <div className="mt-2 divide-y divide-black/5 dark:divide-white/10">
            <Row label="Tanggal">{formatDateLong(data.date)}</Row>
            <Row label="Pemasok">{data.merchant}</Row>
            <Row label="Catatan">{data.note || '-'}</Row>
            <Row label="Dicatat oleh">{firstName(data.createdBy)}</Row>
          </div>
        </Card>

        <Card className="animate-[fadeSlideUp_0.35s_ease-out_both] xl:col-start-1">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Rincian Barang</h2>
            <Badge>{data.items.length} barang</Badge>
          </div>
          <ul className="divide-y divide-black/5 dark:divide-white/10">
            {data.items.map((item) => (
              <li
                key={item.id}
                className="-mx-2 flex items-start justify-between gap-4 rounded-xl px-2 py-3 transition hover:bg-cream/70 dark:hover:bg-white/5"
              >
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    {item.name}
                    <Badge>{item.category}</Badge>
                  </p>
                  <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                    {item.quantity} x {formatRupiah(item.unitPrice)}
                  </p>
                </div>
                <p className="whitespace-nowrap text-sm font-bold">{formatRupiah(item.subtotal)}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="animate-[fadeSlideUp_0.4s_ease-out_both] xl:col-start-2 xl:row-span-3 xl:row-start-1">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Nota Terlampir</h2>
            {verified && (
              <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-leaf/10 px-2.5 py-0.5 text-[11px] font-semibold text-leaf">
                <CircleCheck className="h-3 w-3 animate-pulse" aria-hidden />
                Terverifikasi
              </span>
            )}
          </div>

          {receipt ? (
            <>
              {/* Ringkas (mobile) */}
              <div className="flex items-center gap-3 rounded-xl bg-[#f6efe3] p-3 dark:bg-white/5 md:hidden">
                <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-white dark:bg-charcoal-card">
                  {receipt.preview ? (
                    <img src={receipt.preview} alt="Foto nota" className="h-full w-full object-cover" />
                  ) : (
                    <FileText className="h-6 w-6 text-neutral-400" aria-hidden />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{receipt.name}</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {receipt.size ? `${formatBytes(receipt.size)} · ` : ''}Format {extension}
                  </p>
                  <a
                    href={receipt.preview || '#'}
                    download={receipt.name}
                    onClick={handleDownload}
                    className="mt-1 inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-pumpkin"
                  >
                    <Download className="h-3 w-3" aria-hidden />
                    {downloading ? 'Mengunduh...' : 'Unduh Nota'}
                  </a>
                </div>
              </div>

              {/* Lebar (tablet dan desktop) */}
              <div className="hidden md:block">
                <div className="group relative grid place-items-center overflow-hidden rounded-xl bg-neutral-100 p-3 dark:bg-white/5">
                  {receipt.preview ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setZoomed((z) => !z)}
                        aria-label={zoomed ? 'Perkecil foto nota' : 'Perbesar foto nota'}
                        className="w-full overflow-hidden rounded-md"
                      >
                        <img
                          src={receipt.preview}
                          alt="Foto nota"
                          className={`mx-auto max-h-80 rounded-md object-contain transition-transform duration-300 ease-out ${zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in group-hover:scale-[1.02]'
                            }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoomed((z) => !z)}
                        className="mt-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-neutral-600 shadow-xs transition hover:text-pumpkin dark:bg-charcoal-card dark:text-neutral-300"
                      >
                        {zoomed ? (
                          <>
                            <ZoomOut className="h-3 w-3" aria-hidden />
                            Perkecil
                          </>
                        ) : (
                          <>
                            <ZoomIn className="h-3 w-3" aria-hidden />
                            Klik gambar untuk zoom
                          </>
                        )}
                      </button>
                    </>
                  ) : (
                    <FileText className="h-12 w-12 text-neutral-400" aria-hidden />
                  )}
                </div>
                <p className="mt-3 truncate text-center text-sm font-semibold">{receipt.name}</p>
                <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
                  {receipt.size ? `${formatBytes(receipt.size)} · ` : ''}Format {extension}
                </p>
                <a
                  href={receipt.preview || '#'}
                  download={receipt.name}
                  onClick={handleDownload}
                  className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-pumpkin/10 px-4 py-3 text-sm font-semibold text-pumpkin transition hover:bg-pumpkin/20"
                >
                  <Download className="h-4 w-4" aria-hidden />
                  {downloading ? 'Mengunduh...' : 'Unduh Nota'}
                </a>
              </div>
            </>
          ) : (
            <p className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
              <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
              Tidak ada lampiran nota.
            </p>
          )}
        </Card>

        {/* Selalu di bawah Nota Terlampir */}
        <div className="animate-[fadeSlideUp_0.45s_ease-out_both] xl:col-start-1">
          {role === 'admin' ? (
            <div className="grid grid-cols-2 gap-3">
              <LinkButton
                to={`/laporan/${id}/ubah${location.search}`}
                state={{
                  dari: dariBeranda ? 'beranda' : undefined,
                  dariDetail: true,
                  detailPath,
                }}
                variant="secondary"
              >
                <Pencil className="h-4 w-4" aria-hidden />
                <span className="md:hidden">Ubah</span>
                <span className="hidden md:inline">Ubah Pengeluaran</span>
              </LinkButton>
              <Button
                variant="dangerOutline"
                className="md:bg-danger/10 md:ring-0 md:hover:bg-danger/15"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                <span className="md:hidden">Hapus</span>
                <span className="hidden md:inline">Hapus Pengeluaran</span>
              </Button>
            </div>
          ) : (
            <p className="flex items-center gap-2 rounded-xl bg-neutral-100 p-3 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
              <Info className="h-4 w-4 shrink-0" aria-hidden />
              Hanya Admin yang dapat mengubah atau menghapus data.
            </p>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus pengeluaran ini?"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      >
        <div className="space-y-3">
          <div className="rounded-xl bg-[#f6efe3] p-3 text-xs dark:bg-white/5">
            <p className="text-neutral-500">{data.id} · {formatDateLong(data.date)}</p>
            <p className="font-medium">{data.items.length} barang · {data.merchant}</p>
            <p className="mt-1 text-lg font-bold">{formatRupiah(data.amount)}</p>
          </div>
          <p className="flex items-center justify-center gap-1 text-xs text-danger">
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden />
            Data yang dihapus tidak dapat dikembalikan.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  )
}