import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Info, Paperclip, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { expenseService } from '../services/expenseService'
import { formatBytes, formatDateLong, formatRupiah } from '../lib/format'
import Button, { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, PageLoading } from '../components/ui/Feedback'

function Detail({ label, children }) {
  return (
    <div>
      <p className="text-xs text-neutral-500 dark:text-neutral-400">{label}</p>
      <div className="mt-0.5 font-semibold">{children}</div>
    </div>
  )
}

export default function ExpenseDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { role } = useAuth()
  const toast = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const { data, loading, error } = useQuery(`expense-${id}`, () => expenseService.get(id))

  async function handleDelete() {
    setDeleting(true)
    try {
      await expenseService.remove(id)
      toast.success('Pengeluaran berhasil dihapus')
      navigate('/laporan')
    } catch {
      toast.error('Gagal menghapus, coba lagi')
      setDeleting(false)
    }
  }

  if (loading) return <PageLoading />
  if (error || !data) {
    return (
      <EmptyState
        title="Data tidak ditemukan"
        description="Pengeluaran ini mungkin sudah dihapus."
        action={<LinkButton to="/laporan" variant="secondary">Kembali ke Laporan</LinkButton>}
      />
    )
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <LinkButton to="/laporan" variant="secondary" className="w-full">
        ‹ Kembali ke Laporan
      </LinkButton>

      <Card className="space-y-4">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{data.id}</p>
        <p className="border-b-2 border-pumpkin/60 pb-3 text-4xl font-bold">{formatRupiah(data.amount)}</p>
        <Detail label="Tanggal">{formatDateLong(data.date)}</Detail>
        <Detail label="Kategori"><Badge>{data.category}</Badge></Detail>
        <Detail label="Pemasok">{data.merchant}</Detail>
        <Detail label="Catatan">{data.note || '-'}</Detail>
        <Detail label="Dicatat oleh">{data.createdBy} · {data.source}</Detail>
      </Card>

      <Card>
        <p className="mb-2 text-xs text-neutral-500 dark:text-neutral-400">Nota terlampir</p>
        {data.receipt ? (
          <div className="flex items-center gap-3">
            <Paperclip className="h-5 w-5 text-pumpkin" aria-hidden />
            <div>
              <p className="text-sm font-semibold">{data.receipt.name}</p>
              {data.receipt.size ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">{formatBytes(data.receipt.size)}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Tidak ada lampiran nota.</p>
        )}
      </Card>

      {role === 'admin' ? (
        <div className="grid grid-cols-2 gap-3">
          <LinkButton to={`/laporan/${id}/ubah`} variant="secondary">
            <Pencil className="h-4 w-4" aria-hidden />
            Ubah
          </LinkButton>
          <Button variant="dangerOutline" onClick={() => setConfirmOpen(true)}>
            <Trash2 className="h-4 w-4" aria-hidden />
            Hapus
          </Button>
        </div>
      ) : (
        <p className="flex items-center gap-2 rounded-xl bg-neutral-100 p-3 text-xs text-neutral-600 dark:bg-white/5 dark:text-neutral-300">
          <Info className="h-4 w-4 shrink-0" aria-hidden />
          Hanya Admin yang dapat mengubah atau menghapus data.
        </p>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus pengeluaran ini?"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      >
        <p className="text-danger">Data yang dihapus tidak dapat dikembalikan.</p>
      </ConfirmDialog>
    </div>
  )
}
