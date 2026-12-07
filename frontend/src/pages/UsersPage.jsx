import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, UserMinus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { userService } from '../services/userService'
import { getInitials } from '../lib/format'
import { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState, PageLoading } from '../components/ui/Feedback'
import { DropdownSelect, Input } from '../components/ui/Field'

const COLUMNS = 'grid grid-cols-[minmax(0,1.2fr)_minmax(0,1.5fr)_90px_100px_150px]'
const ROLE_OPTIONS = [
  { value: '', label: 'Peran: Semua' },
  { value: 'owner', label: 'Owner' },
  { value: 'admin', label: 'Admin' },
]
const STATUS_OPTIONS = [
  { value: '', label: 'Status: Semua' },
  { value: 'aktif', label: 'Aktif' },
  { value: 'nonaktif', label: 'Nonaktif' },
]
const roleLabel = (role) => (role === 'owner' ? 'Owner' : 'Admin')
const statusLabel = (status) => (status === 'aktif' ? 'Aktif' : 'Nonaktif')
const Divider = () => <span className="h-3 w-px bg-black/15 dark:bg-white/20" />

function RowActions({ item, isMe, onDelete }) {
  if (isMe) {
    return (
      <span className="whitespace-nowrap rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-semibold text-neutral-500 dark:bg-white/10">
        Akun Anda
      </span>
    )
  }
  return (
    <>
      <Link to={`/pengguna/${item.id}/ubah`} className="font-semibold">
        Ubah
      </Link>
      <Divider />
      <button type="button" className="font-semibold text-danger" onClick={() => onDelete(item)}>
        Hapus
      </button>
    </>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [draft, setDraft] = useState({ search: '', role: '', status: '' })
  const [applied, setApplied] = useState(draft)
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useQuery(
    `users|${applied.search}|${applied.role}|${applied.status}`,
    () => userService.list({ q: applied.search, role: applied.role, status: applied.status }),
  )

  // Mobile: filter langsung berlaku. Desktop: menunggu tombol "Terapkan"
  function update(patch) {
    setDraft((current) => ({ ...current, ...patch }))
    if (isMobile) setApplied((current) => ({ ...current, ...patch }))
  }

  function applyFilters() {
    setApplied(draft)
  }

  function clearSearch() {
    setDraft((current) => ({ ...current, search: '' }))
    setApplied((current) => ({ ...current, search: '' }))
  }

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

  const searchInput = (
    <Input
      icon={Search}
      placeholder="Cari nama atau email..."
      value={draft.search}
      onChange={(e) => update({ search: e.target.value })}
      onClear={clearSearch}
      onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
    />
  )
  const roleSelect = (
    <DropdownSelect
      aria-label="Peran"
      value={draft.role}
      options={ROLE_OPTIONS}
      placeholder="Peran: Semua"
      onChange={(e) => update({ role: e.target.value })}
    />
  )
  const statusSelect = (
    <DropdownSelect
      aria-label="Status"
      value={draft.status}
      options={STATUS_OPTIONS}
      placeholder="Status: Semua"
      onChange={(e) => update({ status: e.target.value })}
    />
  )

  return (
    <div className="space-y-4">
      {isMobile ? (
        <>
          <LinkButton to="/pengguna/tambah" className="w-full">
            <Plus className="h-4 w-4" aria-hidden />
            Tambah Pengguna
          </LinkButton>
          {searchInput}
          <div className="grid grid-cols-2 gap-2.5">
            {roleSelect}
            {statusSelect}
          </div>
        </>
      ) : (
        <>
          <div className="flex justify-end">
            <LinkButton to="/pengguna/tambah" className="px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" aria-hidden />
              Tambah Pengguna
            </LinkButton>
          </div>
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_200px_200px_auto]">
            {searchInput}
            {roleSelect}
            {statusSelect}
            <button
              type="button"
              onClick={applyFilters}
              className="rounded-xl bg-pumpkin/10 px-6 py-3 text-sm font-semibold text-pumpkin ring-1 ring-pumpkin/30 transition hover:bg-pumpkin/20"
            >
              Terapkan
            </button>
          </div>
        </>
      )}

      {!data && loading && <PageLoading />}
      {!data && error && <ErrorState onRetry={reload} />}

      {data && (
        <div className={loading ? 'space-y-4 opacity-60 transition-opacity' : 'space-y-4'}>
          <h2 className="font-semibold">{data.items.length} Pengguna</h2>

          {data.items.length === 0 ? (
            <Card>
              <EmptyState title="Pengguna tidak ditemukan" description="Ubah kata kunci atau filter." />
            </Card>
          ) : isMobile ? (
            <div className="space-y-3">
              {data.items.map((item) => (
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
                      <div className="flex shrink-0 items-center gap-2 text-xs">
                        <RowActions item={item} isMe={item.id === me.id} onDelete={setTarget} />
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={item.role === 'owner' ? 'orange' : 'gray'}>{roleLabel(item.role)}</Badge>
                      <Badge tone={item.status === 'aktif' ? 'green' : 'gray'}>{statusLabel(item.status)}</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-0">
              <div className={`${COLUMNS} gap-3 border-b border-black/5 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:border-white/10`}>
                <span>Nama</span>
                <span>Email</span>
                <span>Peran</span>
                <span>Status</span>
                <span className="text-right">Aksi</span>
              </div>
              <ul className="divide-y divide-black/5 dark:divide-white/10">
                {data.items.map((item) => (
                  <li key={item.id} className={`${COLUMNS} items-center gap-3 px-5 py-3 text-sm`}>
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-xs font-bold text-pumpkin">
                        {getInitials(item.name)}
                      </span>
                      <span className="truncate font-semibold">{item.name}</span>
                    </span>
                    <span className="truncate text-neutral-500 dark:text-neutral-400">{item.email}</span>
                    <span>
                      <Badge tone={item.role === 'owner' ? 'orange' : 'gray'}>{roleLabel(item.role)}</Badge>
                    </span>
                    <span>
                      <Badge tone={item.status === 'aktif' ? 'green' : 'gray'}>{statusLabel(item.status)}</Badge>
                    </span>
                    <span className="flex items-center justify-end gap-2 text-xs">
                      <RowActions item={item} isMe={item.id === me.id} onDelete={setTarget} />
                    </span>
                  </li>
                ))}
              </ul>
              <p className="border-t border-black/5 px-5 py-3 text-xs text-neutral-500 dark:border-white/10 dark:text-neutral-400">
                Menampilkan {data.items.length} dari {data.total} pengguna
              </p>
            </Card>
          )}

          {isMobile && (
            <p className="text-center text-xs text-neutral-400">
              Menampilkan {data.items.length} dari {data.total} pengguna
            </p>
          )}

          {!isMobile && (
            <Card>
              <h2 className="font-semibold">Hak Akses</h2>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                Admin mencatat pengeluaran. Owner meninjau laporan dan mengelola akun pengguna.
              </p>
            </Card>
          )}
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
              <p>{roleLabel(target.role)} · {statusLabel(target.status)}</p>
            </div>
            <p className="text-danger">Akses akun akan dicabut. Riwayat transaksi tetap tersimpan.</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}