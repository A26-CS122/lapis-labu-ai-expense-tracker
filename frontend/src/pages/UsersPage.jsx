import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, RotateCcw, Search, ShieldCheck, UserMinus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { userService } from '../services/userService'
import { getInitials } from '../lib/format'
import { LinkButton } from '../components/ui/Button'
import { Badge, Card } from '../components/ui/Card'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { EmptyState, ErrorState } from '../components/ui/Feedback'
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

function UsersLoader() {
  return (
    <div
      role="status"
      aria-label="Memuat daftar pengguna"
      className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-cream/75 backdrop-blur-[2px] dark:bg-charcoal/75"
    >
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span
          aria-hidden
          className="absolute inset-0 animate-ping rounded-full bg-pumpkin/20"
        />
        <span
          aria-hidden
          className="absolute inset-1.5 animate-pulse rounded-full bg-amber-300/25"
        />
        <div
          aria-hidden
          className="relative flex items-center gap-1.5 rounded-2xl border border-pumpkin/25 bg-white px-3.5 py-3 shadow-md dark:border-white/10 dark:bg-charcoal-card"
        >
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-pumpkin [animation-delay:-0.25s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.12s]" />
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-leaf" />
        </div>
      </div>
      <p className="text-xs font-semibold tracking-wide text-neutral-600 dark:text-neutral-300">
        Memuat daftar pengguna...
      </p>
    </div>
  )
}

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
      <Link to={`/pengguna/${item.id}/ubah`} className="font-semibold transition hover:text-pumpkin">
        Ubah
      </Link>
      <Divider />
      <button
        type="button"
        className="font-semibold text-danger transition hover:underline"
        onClick={() => onDelete(item)}
      >
        Hapus
      </button>
    </>
  )
}

export default function UsersPage() {
  const { user: me } = useAuth()
  const toast = useToast()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const desktopAddBtnWrapRef = useRef(null)
  const [filters, setFilters] = useState({ search: '', role: '', status: '' })
  const [target, setTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useQuery(
    `users|${filters.search}|${filters.role}|${filters.status}`,
    () => userService.list({ q: filters.search, role: filters.role, status: filters.status }),
  )

  useEffect(() => {
    const linkEl = desktopAddBtnWrapRef.current?.querySelector('a')
    if (!linkEl) return undefined
    const prevWidth = linkEl.style.width
    const prevMaxWidth = linkEl.style.maxWidth
    const prevDisplay = linkEl.style.display
    if (!isMobile) {
      linkEl.style.width = '190px'
      linkEl.style.maxWidth = '190px'
      linkEl.style.display = 'inline-flex'
    } else {
      linkEl.style.width = prevWidth
      linkEl.style.maxWidth = prevMaxWidth
      linkEl.style.display = prevDisplay
    }
    return () => {
      linkEl.style.width = prevWidth
      linkEl.style.maxWidth = prevMaxWidth
      linkEl.style.display = prevDisplay
    }
  }, [isMobile, data])

  const hasFilter = Boolean(filters.search.trim() || filters.role || filters.status)

  function update(patch) {
    setFilters((current) => ({ ...current, ...patch }))
  }

  function clearSearch() {
    setFilters((current) => ({ ...current, search: '' }))
  }

  function resetFilters() {
    setFilters({ search: '', role: '', status: '' })
  }

  async function confirmDelete() {
    setDeleting(true)
    try {
      await userService.remove(target.id)
      toast.success('Pengguna berhasil dihapus')
      setTarget(null)
      reload()
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Gagal menghapus, coba lagi'
      toast.error(msg)
    } finally {
      setDeleting(false)
    }
  }

  const searchInput = (
    <Input
      icon={Search}
      placeholder="Cari nama atau email..."
      value={filters.search}
      onChange={(e) => update({ search: e.target.value })}
      onClear={clearSearch}
    />
  )
  const roleSelect = (
    <div className="relative z-20 min-w-0">
      <DropdownSelect
        aria-label="Peran"
        value={filters.role}
        options={ROLE_OPTIONS}
        placeholder="Peran: Semua"
        onChange={(e) => update({ role: e.target.value })}
      />
    </div>
  )
  const statusSelect = (
    <div className="relative z-20 min-w-0">
      <DropdownSelect
        aria-label="Status"
        value={filters.status}
        options={STATUS_OPTIONS}
        placeholder="Status: Semua"
        onChange={(e) => update({ status: e.target.value })}
      />
    </div>
  )
  const resetButton = hasFilter && (
    <button
      type="button"
      onClick={resetFilters}
      aria-label="Reset Filter Pengguna"
      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-pumpkin/30 bg-pumpkin/10 px-3 py-3 text-xs font-semibold text-pumpkin transition hover:bg-pumpkin/20 md:py-2.5"
    >
      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
      <span>Reset</span>
    </button>
  )

  return (
    <div className="min-w-0 space-y-4 pb-6 sm:pb-4">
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

      {isMobile ? (
        <div className="relative z-20 animate-[fadeSlideUp_0.25s_ease-out_both] space-y-3 overflow-visible">
          <LinkButton to="/pengguna/tambah" className="w-full justify-center">
            <Plus className="h-4 w-4" aria-hidden />
            Tambah Pengguna
          </LinkButton>
          <div className="flex items-center gap-2">
            <div className="min-w-0 flex-1">{searchInput}</div>
            {resetButton}
          </div>
          <div className="relative z-20 grid grid-cols-2 gap-2.5 overflow-visible">
            {roleSelect}
            {statusSelect}
          </div>
        </div>
      ) : (
        <div className="relative z-20 animate-[fadeSlideUp_0.25s_ease-out_both] space-y-3 overflow-visible">
          <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_190px_190px_auto]">
            {searchInput}
            {roleSelect}
            {statusSelect}
            {resetButton && <div className="flex items-center">{resetButton}</div>}
          </div>
        </div>
      )}

      {!data && loading && <UsersLoader />}
      {!data && error && <ErrorState onRetry={reload} />}

      {data && (
        <div
          className={`relative z-10 animate-[fadeSlideUp_0.35s_ease-out_both] ${loading ? 'space-y-4 opacity-60 transition-opacity' : 'space-y-4'
            }`}
        >
          {isMobile ? (
            <h2 className="font-semibold">{data.items.length} Pengguna</h2>
          ) : (
            <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_190px_190px_auto]">
              <h2 className="font-semibold">{data.items.length} Pengguna</h2>
              <div ref={desktopAddBtnWrapRef} className="flex w-47.5 justify-end md:col-start-3">
                <LinkButton to="/pengguna/tambah" className="w-47.5 justify-center px-3 py-2.5 text-xs">
                  <Plus className="h-3.5 w-3.5" aria-hidden />
                  Tambah Pengguna
                </LinkButton>
              </div>
            </div>
          )}

          {data.items.length === 0 ? (
            <Card>
              <EmptyState title="Pengguna tidak ditemukan" description="Ubah kata kunci atau filter." />
            </Card>
          ) : isMobile ? (
            <div className="space-y-3">
              {data.items.map((item, idx) => (
                <Card
                  key={item.id}
                  style={{ animationDelay: `${Math.min(idx * 40, 240)}ms` }}
                  className="group flex animate-[fadeSlideUp_0.35s_ease-out_both] items-start gap-3 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-sm font-bold text-pumpkin transition-transform duration-200 group-hover:scale-105">
                    {getInitials(item.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-1.5 min-[400px]:flex-row min-[400px]:items-start">
                      <div className="min-w-0">
                        <p className="font-semibold wrap-break-word">{item.name}</p>
                        <p className="break-all text-xs text-neutral-500 dark:text-neutral-400">
                          {item.email}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 text-xs">
                        <RowActions item={item} isMe={item.id === me.id} onDelete={setTarget} />
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Badge tone={item.role === 'owner' ? 'orange' : 'gray'}>
                        {roleLabel(item.role)}
                      </Badge>
                      <Badge tone={item.status === 'aktif' ? 'green' : 'gray'}>
                        {statusLabel(item.status)}
                      </Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-0">
              <div
                className={`${COLUMNS} gap-3 border-b border-black/5 px-5 py-3 text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:border-white/10`}
              >
                <span>Nama</span>
                <span>Email</span>
                <span>Peran</span>
                <span>Status</span>
                <span className="text-right">Aksi</span>
              </div>
              <ul className="divide-y divide-black/5 dark:divide-white/10">
                {data.items.map((item, idx) => (
                  <li
                    key={item.id}
                    style={{ animationDelay: `${Math.min(idx * 40, 240)}ms` }}
                    className={`${COLUMNS} group animate-[fadeSlideUp_0.35s_ease-out_both] items-center gap-3 px-5 py-3 text-sm transition-colors duration-150 hover:bg-cream/70 dark:hover:bg-white/5`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-xs font-bold text-pumpkin transition-transform duration-200 group-hover:scale-105">
                        {getInitials(item.name)}
                      </span>
                      <span className="truncate font-semibold">{item.name}</span>
                    </span>
                    <span className="truncate text-neutral-500 dark:text-neutral-400">{item.email}</span>
                    <span>
                      <Badge tone={item.role === 'owner' ? 'orange' : 'gray'}>
                        {roleLabel(item.role)}
                      </Badge>
                    </span>
                    <span>
                      <Badge tone={item.status === 'aktif' ? 'green' : 'gray'}>
                        {statusLabel(item.status)}
                      </Badge>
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
            <Card className="transition duration-200 hover:shadow-md">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
                <h2 className="font-semibold">Hak Akses</h2>
              </div>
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
              <p>
                {roleLabel(target.role)} · {statusLabel(target.status)}
              </p>
            </div>
            <p className="text-danger">Akses akun akan dicabut. Riwayat transaksi tetap tersimpan.</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  )
}