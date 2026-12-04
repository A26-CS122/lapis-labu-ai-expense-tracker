import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExpenseForm from '../components/expense/ExpenseForm'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, PageLoading } from '../components/ui/Feedback'
import { LinkButton } from '../components/ui/Button'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'

export default function EditExpensePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false)
  const { data, loading, error } = useQuery(`expense-edit-${id}`, () => expenseService.get(id))

  async function handleSubmit(values, receipt) {
    setSubmitting(true)
    try {
      await expenseService.update(id, { ...values, receipt })
      toast.success('Perubahan berhasil disimpan')
      navigate('/laporan')
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSubmitting(false)
    }
  }

  function handleCancelRequest(hasUnsavedChanges) {
    if (!hasUnsavedChanges) {
      navigate('/laporan')
      return
    }
    setConfirmCancelOpen(true)
  }

  if (loading) return <PageLoading />
  if (error || !data) {
    return (
      <EmptyState
        title="Data tidak ditemukan"
        action={<LinkButton to="/laporan" variant="secondary">Kembali ke Laporan</LinkButton>}
      />
    )
  }

  return (
    <>
      <ExpenseForm
        key={data.id}
        mode="edit"
        initial={data}
        initialReceipt={data.receipt}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={handleCancelRequest}
      />

      <ConfirmDialog
        open={confirmCancelOpen}
        title="Batalkan perubahan?"
        confirmLabel="Ya, Batalkan"
        cancelLabel="Lanjut Mengubah"
        onConfirm={() => {
          setConfirmCancelOpen(false)
          navigate('/laporan')
        }}
        onCancel={() => setConfirmCancelOpen(false)}
      >
        <p className="text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
          Perubahan yang belum disimpan akan hilang jika kembali ke halaman Laporan.
        </p>
      </ConfirmDialog>
    </>
  )
}