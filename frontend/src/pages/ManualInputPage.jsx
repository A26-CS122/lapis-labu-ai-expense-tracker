import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import ExpenseForm from '../components/expense/ExpenseForm'
import { Notice } from '../components/ui/Feedback'
import { useToast } from '../context/ToastContext'
import { expenseService } from '../services/expenseService'

export default function ManualInputPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)
  const scan = location.state?.scan // diisi oleh halaman Pindai Nota

  async function handleSubmit(values, receipt) {
    setSubmitting(true)
    try {
      await expenseService.create({
        ...values,
        source: scan ? 'Pindai Nota' : 'Input Manual',
        receipt,
      })
      toast.success('Pengeluaran berhasil disimpan')
      navigate('/')
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      {scan && (
        <Notice tone="info" title="Periksa kembali hasil bacaan">
          Hasil dibaca otomatis dari foto nota. Perbaiki jika ada yang salah.
        </Notice>
      )}
      <ExpenseForm
        key={scan ? 'scan' : 'manual'}
        mode="create"
        initial={scan?.data}
        initialReceipt={scan?.receipt ?? null}
        aiFields={scan ? ['date', 'merchant', 'items', 'total'] : []}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/')}
      />
    </div>
  )
}