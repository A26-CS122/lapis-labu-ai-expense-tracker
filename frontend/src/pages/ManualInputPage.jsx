import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import ExpenseForm from '../components/expense/ExpenseForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { Notice } from '../components/ui/Feedback'
import { useToast } from '../context/ToastContext'
import { expenseService } from '../services/expenseService'

function getCreateErrorMessage(error) {
  const status = error?.response?.status
  const data = error?.response?.data

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const joined = data.errors.map((item) => item?.message).filter(Boolean).join(', ')
    if (joined) return joined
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

export default function ManualInputPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const [formDirty, setFormDirty] = useState(false)

  const scan = location.state?.scan // diisi oleh halaman Pindai Nota
  const aiFields = Array.isArray(scan?.aiFields) ? scan.aiFields : []
  // Tanggal hasil OCR bisa meleset jauh; peringatkan supaya nota tidak hilang dari Beranda/Laporan hari ini.
  const tahunNota = Number(String(scan?.data?.date ?? '').slice(0, 4))
  const tanggalJanggal = Boolean(tahunNota) && tahunNota !== new Date().getFullYear()
  const aiGagal =
    scan?.data?.aiStatus === 'failed' || scan?.data?.aiStatus === 'timeout' || aiFields.length === 0

  async function handleSubmit(values, receipt) {
    if (submitting) return
    setSubmitting(true)
    try {
      const resolvedReceipt = receipt ?? scan?.receipt ?? null
      const lampiran =
        resolvedReceipt?.name ?? scan?.lampiran ?? scan?.data?.lampiran ?? null

      await expenseService.create({
        ...values,
        source: scan ? 'Pindai Nota' : 'Input Manual',
        lampiran,
        receipt: resolvedReceipt,
      })
      toast.success('Pengeluaran berhasil disimpan')
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(getCreateErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  function handleCancelRequest(hasUnsavedChanges) {
    if (submitting) return
    const isDirty = typeof hasUnsavedChanges === 'boolean' ? hasUnsavedChanges : formDirty || Boolean(scan)
    if (!isDirty) {
      navigate('/')
      return
    }
    setConfirmCancelOpen(true)
  }

  function handleConfirmCancel() {
    setConfirmCancelOpen(false)
    navigate('/')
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

      {scan && tanggalJanggal && (
        <div className="animate-[fadeSlideUp_0.2s_ease-out_both]">
          <Notice tone="error" title={`Tanggal nota terbaca ${tahunNota}`}>
            Tahun nota bukan {new Date().getFullYear()}. Ubah tanggal bila nota ini dicatat hari ini.
          </Notice>
        </div>
      )}

      {scan && (
        <div className="animate-[fadeSlideUp_0.25s_ease-out_both]">
          {aiGagal ? (
            <Notice tone="error" title="Nota belum terbaca otomatis">
              Lampiran tersimpan, tetapi isian harus dilengkapi manual.
            </Notice>
          ) : (
            <Notice tone="info" title="Periksa kembali hasil bacaan">
              Hasil dibaca otomatis dari foto nota. Perbaiki jika ada yang salah.
            </Notice>
          )}
        </div>
      )}

      <div
        className={`animate-[fadeSlideUp_0.35s_ease-out_both] transition-opacity duration-200 ${submitting ? 'pointer-events-none opacity-70' : 'opacity-100'
          }`}
      >
        <ExpenseForm
          key={scan ? 'scan' : 'manual'}
          mode="create"
          initial={scan?.data}
          initialReceipt={scan?.receipt ?? null}
          aiFields={aiFields}
          submitting={submitting}
          onDirtyChange={setFormDirty}
          onSubmit={handleSubmit}
          onCancel={handleCancelRequest}
        />
      </div>

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Batalkan input pengeluaran?"
        confirmLabel="Ya, Batalkan"
        cancelLabel="Lanjut Mengisi"
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      >
        <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-neutral-700 dark:text-neutral-200">
          <TriangleAlert
            className="mt-0.5 h-4 w-4 shrink-0 animate-bounce text-amber-600 dark:text-amber-400"
            aria-hidden
          />
          <p>
            Isian yang sudah kamu tulis belum disimpan dan akan hilang jika kembali ke Beranda.
          </p>
        </div>
      </ConfirmDialog>
    </div>
  )
}