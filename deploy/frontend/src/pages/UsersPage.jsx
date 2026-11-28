import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, UserMinus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { userService } from '../services/userService'
import { getInitials } from '../lib/format'
import { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState, PageLoading } from '../components/ui/Feedback'
import { Input, Select } from '../components/ui/Field'

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useQuery(
    `users|${search}|${roleFilter}|${statusFilter}`,
    () => userService.list({ q: search, role: roleFilter, status: statusFilter }),
  )

  async function confirmDelete() {
    setDeleting(true)
    try {
      await userService.remove(target.id)
      toast.success('Pengguna berhasil dihapus')
      setTarget(null)
      reload()
    } catch {
      toast.error('Gagal menghapus, coba lagi')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <LinkButton to="/pengguna/tambah" className="w-full">
        <Plus className="h-4 w-4" aria-hidden />
        Tambah Pengguna
      </LinkButton>

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" aria-hidden />
        <Input
          placeholder="Cari nama atau email..."
          className="pl-11"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select aria-label="Peran" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">Peran: Semua</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
        </Select>
        <Select aria-label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">Status: Semua</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </Select>
      </div>

      {!data && loading && <PageLoading />}
      {!data && error && <ErrorState onRetry={reload} />}

      {data && (
        <div className={loading ? 'space-y-3 opacity-60 transition-opacity' : 'space-y-3'}>
          <h2 className="font-semibold">{data.items.length} Pengguna</h2>

          {data.items.length === 0 ? (
            <Card>
              <EmptyState title="Pengguna tidak ditemukan" description="Ubah kata kunci atau filter." />
            </Card>
          ) : (
            data.items.map((item) => {
              const isMe = item.id === me.id
              return (
                <Card key={item.id} className="flex items-start gap-3 p-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-sm font-bold text-pumpkin">
                    {getInitials(item.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{item.name}</p>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{item.email}</p>
                      </div>
                      {isMe ? (
                        <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 dark:bg-white/10">
                          Akun Anda
                        </span>
                      ) : (
                        <div className="flex shrink-0 items-center gap-2 text-xs font-semibold">
                          <Link to={`/pengguna/${item.id}/ubah`}>Ubah</Link>
                          <span className="h-3 w-px bg-black/15 dark:bg-white/20" />
                          <button type="button" className="text-danger" onClick={() => setTarget(item)}>
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={item.role === 'owner' ? 'orange' : 'gray'}>
                        {item.role === 'owner' ? 'Owner' : 'Admin'}
                      </Badge>
                      <Badge tone={item.status === 'aktif' ? 'green' : 'gray'}>
                        {item.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </div>
                  </div>
                </Card>
              )
            })
          )}

          <p className="text-center text-xs text-neutral-400">
            Menampilkan {data.items.length} dari {data.total} pengguna
          </p>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title="Hapus pengguna ini?"
        icon={UserMinus}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      >
        {target && (
          <div className="space-y-3">
            <div className="rounded-xl bg-neutral-100 p-3 dark:bg-white/5">
              <p className="font-bold">{target.name}</p>
              <p>{target.email}</p>
              <p>{target.role === 'owner' ? 'Owner' : 'Admin'} · {target.status === 'aktif' ? 'Aktif' : 'Nonaktif'}</p>
            </div>
            <p className="text-danger">Akses akun akan dicabut. Riwayat transaksi tetap tersimpan.</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}