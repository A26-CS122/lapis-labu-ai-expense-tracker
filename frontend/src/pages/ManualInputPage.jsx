import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ExpenseForm from '../components/expense/ExpenseForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { Notice } from '../components/ui/Feedback'
import { useToast } from '../context/ToastContext'
import { expenseService } from '../services/expenseService'

export default function ManualInputPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const [formDirty, setFormDirty] = useState(false)

  const scan = location.state?.scan // diisi oleh halaman Pindai Nota
  const aiFields = Array.isArray(scan?.aiFields) ? scan.aiFields : []

  async function handleSubmit(values, receipt) {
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
      navigate('/')
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSubmitting(false)
    }
  }

  function handleCancelRequest(hasUnsavedChanges) {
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
      {scan && (
        <Notice tone="info" title="Periksa kembali hasil bacaan">
          {aiFields.length > 0
            ? 'Hasil dibaca otomatis dari foto nota. Perbaiki jika ada yang salah.'
            : 'Nota belum terbaca otomatis oleh AI. Silakan lengkapi data secara manual.'}
        </Notice>
      )}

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

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Batalkan input pengeluaran?"
        confirmLabel="Ya, Batalkan"
        cancelLabel="Lanjut Mengisi"
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      >
        <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
          Isian yang sudah kamu tulis belum disimpan dan akan hilang jika kembali ke Beranda.
        </p>
      </ConfirmDialog>
    </div>
  )
}