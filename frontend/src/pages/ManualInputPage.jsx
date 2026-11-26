import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ExpenseForm from '../components/expense/ExpenseForm'
import { useToast } from '../context/ToastContext'
import { expenseService } from '../services/expenseService'

export default function ManualInputPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(values, receipt) {
    setSubmitting(true)
    try {
      await expenseService.create({ ...values, source: 'Input Manual', receipt })
      toast.success('Pengeluaran berhasil disimpan')
      navigate('/')
    } catch {
      toast.error('Gagal menyimpan, coba lagi')
    } finally {
      setSubmitting(false)
    }
  }

  return <ExpenseForm submitting={submitting} onSubmit={handleSubmit} onCancel={() => navigate('/')} />
}