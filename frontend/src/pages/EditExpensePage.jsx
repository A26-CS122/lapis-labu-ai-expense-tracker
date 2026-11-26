import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ExpenseForm from '../components/expense/ExpenseForm'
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
  const { data, loading, error } = useQuery(`expense-edit-${id}`, () => expenseService.get(id))

  async function handleSubmit(values, receipt) {
    setSubmitting(true)
    try {
      await expenseService.update(id, { ...values, receipt })
      toast.success('Perubahan berhasil disimpan')
      navigate(`/laporan/${id}`)
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSubmitting(false)
    }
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
    <ExpenseForm
      key={data.id}
      initial={data}
      initialReceipt={data.receipt}
      submitLabel="Simpan Perubahan"
      submitting={submitting}
      onSubmit={handleSubmit}
      onCancel={() => navigate(`/laporan/${id}`)}
    />
  )
}