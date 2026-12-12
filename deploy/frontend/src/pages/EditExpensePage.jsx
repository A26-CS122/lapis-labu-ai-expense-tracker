import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import ExpenseForm from '../components/expense/ExpenseForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, PageLoading } from '../components/ui/Feedback'
import { LinkButton } from '../components/ui/Button'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import api from '../lib/axios'
import { USE_MOCK } from '../lib/env'

const RECEIPT_CACHE_PREFIX = 'llp_receipt_preview_'

function readCachedReceipt(id) {
  try {
    const raw = sessionStorage.getItem(`${RECEIPT_CACHE_PREFIX}${id}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeCachedReceipt(id, receipt) {
  try {
    if (!receipt) {
      sessionStorage.removeItem(`${RECEIPT_CACHE_PREFIX}${id}`)
      return
    }
    const preview = receipt.preview || receipt.url || ''
    if (typeof preview === 'string' && preview && !preview.startsWith('blob:')) {
      sessionStorage.setItem(
        `${RECEIPT_CACHE_PREFIX}${id}`,
        JSON.stringify({
          name: receipt.name || 'nota.jpg',
          size: receipt.size || 0,
          date: receipt.date || '',
          preview,
          url: preview,
        }),
      )
    }
  } catch {
    // abaikan jika kuota storage penuh
  }
}

function getUpdateErrorMessage(error) {
  const status = error?.response?.status
  const data = error?.response?.data

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const details = data.errors
      .map((item) => item?.message)
      .filter(Boolean)
      .join(', ')
    if (details) return details
  }

  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message.trim()
  }

  if (status === 413) return 'Ukuran berkas nota terlalu besar. Gunakan gambar maksimal 10 MB.'
  if (status === 502 || status === 503) {
    return 'Layanan pendukung sedang sibuk atau tidak tersedia. Coba beberapa saat lagi.'
  }
  if (status === 400) return 'Data pengeluaran tidak valid. Periksa kembali isian formulir.'

  return error?.message || 'Gagal menyimpan, coba lagi'
}

function extractImageSource(candidate, allowBlob = false) {
  if (!candidate) return ''
  if (typeof candidate === 'string') {
    const trimmed = candidate.trim()
    if (!trimmed) return ''
    if (!allowBlob && trimmed.startsWith('blob:')) return ''
    return trimmed
  }
  if (typeof candidate === 'object') {
    const pick =
      candidate.preview ||
      candidate.url ||
      candidate.previewUrl ||
      candidate.preview_url ||
      candidate.imageUrl ||
      candidate.image_url ||
      candidate.downloadUrl ||
      candidate.download_url ||
      candidate.src ||
      candidate.base64 ||
      candidate.dataUrl ||
      candidate.data_url ||
      ''
    return typeof pick === 'string' && (allowBlob || !pick.startsWith('blob:')) ? pick.trim() : ''
  }
  return ''
}

function resolveReceiptData(data, fallbackUrl = '', cached = null) {
  if (!data) return null
  const raw = data.receipt ?? data.nota ?? data.attachment ?? null
  const directUrl =
    extractImageSource(raw) ||
    extractImageSource(data.receiptUrl) ||
    extractImageSource(data.receipt_url) ||
    extractImageSource(data.imageUrl) ||
    extractImageSource(data.image_url) ||
    extractImageSource(data.notaUrl) ||
    extractImageSource(data.nota_url) ||
    ''

  const finalUrl = directUrl || fallbackUrl || extractImageSource(cached) || ''

  if (raw && typeof raw === 'object') {
    return {
      ...raw,
      ...(finalUrl ? { preview: finalUrl, url: raw.url || finalUrl } : {}),
    }
  }

  if (typeof raw === 'string' && raw.trim()) {
    return {
      name: raw.split('/').pop()?.split('?')[0] || 'nota.jpg',
      ...(finalUrl ? { preview: finalUrl, url: finalUrl } : {}),
    }
  }

  if (finalUrl) {
    return {
      name: cached?.name || finalUrl.split('/').pop()?.split('?')[0] || 'nota.jpg',
      size: cached?.size || 0,
      date: cached?.date || '',
      preview: finalUrl,
      url: finalUrl,
    }
  }

  return null
}

export default function EditExpensePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const sisaQuery = new URLSearchParams(location.search)
  const parameterAsal = sisaQuery.get('from')
  const dariBeranda = parameterAsal === 'beranda' || location.state?.dari === 'beranda'
  const dariDetail = Boolean(location.state?.dariDetail) && location.state?.dari !== 'laporan'
  // 'from' juga nama parameter filter tanggal, jadi hanya dibuang bila isinya 'beranda'.
  if (parameterAsal === 'beranda') sisaQuery.delete('from')
  const filterLaporan = sisaQuery.toString()
  const detailUrl =
    location.state?.detailPath || `/laporan/${id}${location.search}`
  const laporanUrl = `/laporan${filterLaporan ? `?${filterLaporan}` : ''}`

  // Jika dibuka dari Detail Pengeluaran, Batal selalu kembali ke Detail Pengeluaran dulu.
  const kembaliBatal = dariDetail ? detailUrl : dariBeranda ? '/' : laporanUrl
  const tujuanBatalText = dariDetail
    ? 'halaman Detail Pengeluaran'
    : dariBeranda
      ? 'halaman Beranda'
      : 'halaman Laporan'

  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const [receiptFetchState, setReceiptFetchState] = useState({ key: '', url: '' })
  const { data, loading, error } = useQuery(`expense-edit-${id}`, () => expenseService.get(id))

  const dataKey = data ? `${id}|${data.id ?? ''}|${data.receipt?.name ?? ''}` : ''

  useEffect(() => {
    if (!data) return undefined

    let active = true
    let createdBlobUrl = ''
    const cached = readCachedReceipt(id)
    const existingUrl = resolveReceiptData(data, '', cached)?.preview

    if (existingUrl) {
      return undefined
    }

    async function fetchFallbackReceiptUrl() {
      const fnCandidates = [
        expenseService.getReceiptUrl,
        expenseService.receiptUrl,
        expenseService.getReceipt,
      ].filter((fn) => typeof fn === 'function')

      for (const fn of fnCandidates) {
        try {
          const res = await fn.call(expenseService, id)
          const url = extractImageSource(res)
          if (url && active) {
            setReceiptFetchState({ key: dataKey, url })
            return
          }
        } catch {
          // abaikan jika method tidak tersedia atau gagal
        }
      }

      const hasReceiptMeta = Boolean(
        data?.receipt?.name || data?.nota?.name || data?.attachment?.name || data?.receipt || data?.nota,
      )
      if (!USE_MOCK && hasReceiptMeta) {
        try {
          const res = await api.get(`/expenses/${id}/lampiran`, { responseType: 'blob' })
          if (res?.data) {
            createdBlobUrl = URL.createObjectURL(res.data)
            if (active) {
              setReceiptFetchState({ key: dataKey, url: createdBlobUrl })
            } else {
              URL.revokeObjectURL(createdBlobUrl)
            }
          }
        } catch {
          // abaikan jika endpoint lampiran tidak mengembalikan gambar
        }
      }
    }

    fetchFallbackReceiptUrl()
    return () => {
      active = false
      if (createdBlobUrl) URL.revokeObjectURL(createdBlobUrl)
    }
  }, [data, dataKey, id])

  async function handleSubmit(values, receipt) {
    if (submitting) return
    setSubmitting(true)
    try {
      await expenseService.update(id, { ...values, receipt })
      writeCachedReceipt(id, receipt)
      toast.success('Perubahan berhasil disimpan')
      navigate(laporanUrl, { replace: true })
    } catch (err) {
      toast.error(getUpdateErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  function handleCancelRequest(hasUnsavedChanges) {
    if (submitting) return
    if (!hasUnsavedChanges) {
      navigate(kembaliBatal)
      return
    }
    setConfirmCancelOpen(true)
  }

  if (loading) return <PageLoading />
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
          action={
            <LinkButton to={kembaliBatal} variant="secondary">
              {dariDetail
                ? 'Kembali ke Detail Pengeluaran'
                : dariBeranda
                  ? 'Kembali ke Beranda'
                  : 'Kembali ke Laporan'}
            </LinkButton>
          }
        />
      </div>
    )
  }

  const fetchedReceiptUrl = receiptFetchState.key === dataKey ? receiptFetchState.url : ''
  const cachedReceipt = readCachedReceipt(id)
  const initialReceipt = resolveReceiptData(data, fetchedReceiptUrl, cachedReceipt)

  return (
    <div>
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

      <div
        className={`animate-[fadeSlideUp_0.35s_ease-out_both] transition-opacity duration-200 ${submitting ? 'pointer-events-none opacity-70' : 'opacity-100'
          }`}
      >
        <ExpenseForm
          key={`${data.id}-${initialReceipt?.preview || 'no-preview'}`}
          mode="edit"
          initial={data}
          initialReceipt={initialReceipt}
          submitting={submitting}
          onSubmit={handleSubmit}
          onCancel={handleCancelRequest}
        />
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Batalkan perubahan?"
        confirmLabel="Ya, Batalkan"
        cancelLabel="Lanjut Mengubah"
        onConfirm={() => {
          setConfirmCancelOpen(false)
          navigate(kembaliBatal)
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      >
        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-neutral-700 dark:text-neutral-200">
          <TriangleAlert
            className="mt-0.5 h-4 w-4 shrink-0 animate-bounce text-amber-600 dark:text-amber-400"
            aria-hidden
          />
          <p>
            Perubahan yang belum disimpan akan hilang jika kembali ke {tujuanBatalText}.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  )
}