import { useState } from 'react'
import { CircleAlert, Lock, LogOut, Mail, ShieldCheck, SquarePen, Store } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ROLE_LABEL } from '../config/navigation'
import { getInitials } from '../lib/format'
import { Badge, Card } from '../components/ui/Card'
import Button, { LinkButton } from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'

function ReadOnlyField({ label, value, icon: Icon }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold">{label}</p>
      <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-[#f6efe3] px-4 py-3 text-sm dark:border-white/10 dark:bg-white/5">
        <Icon className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
        <span className="min-w-0 flex-1 truncate">{value}</span>
        <Lock className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, role, logout } = useAuth()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [confirmOpen, setConfirmOpen] = useState(false)

  const identity = (
    <div className="flex items-center gap-4 border-b-2 border-pumpkin/70 pb-4">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-pumpkin text-lg font-bold text-white">
        {getInitials(user.name)}
      </div>
      <div className="min-w-0">
        <p className="truncate text-xl font-bold">{user.name}</p>
        <p className="mt-1 flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          {role === 'admin' ? 'Admin Operasional' : 'Pemilik usaha'}
          <Badge tone="green">• Aktif</Badge>
        </p>
      </div>
    </div>
  )

  const fields = (
    <div className="space-y-4">
      <ReadOnlyField label="Email" value={user.email} icon={Mail} />
      <ReadOnlyField label="Peran" value={ROLE_LABEL[role]} icon={ShieldCheck} />
      <ReadOnlyField label="Usaha" value="Lapis Labu Samarinda" icon={Store} />
    </div>
  )

  const note = (
    <p className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
      <CircleAlert className="h-3.5 w-3.5 shrink-0" aria-hidden />
      {role === 'admin' ? 'Akun dikelola oleh Owner.' : 'Perubahan akun dilakukan lewat Ubah Informasi Pengguna.'}
    </p>
  )

  const editButton = role === 'owner' && (
    <LinkButton to="/profil/ubah" className="w-full">
      <SquarePen className="h-4 w-4" aria-hidden />
      Ubah Informasi Pengguna
    </LinkButton>
  )

  const dialog = (
    <ConfirmDialog
      open={confirmOpen}
      title="Keluar dari akun?"
      icon={LogOut}
      confirmLabel="Ya, Keluar"
      onConfirm={logout}
      onCancel={() => setConfirmOpen(false)}
    >
      Kamu perlu masuk lagi untuk memakai aplikasi.
    </ConfirmDialog>
  )

  if (isMobile) {
    return (
      <div className="flex min-h-[calc(100dvh-13rem)] flex-col gap-4">
        <Card className="border-b-4 border-pumpkin/70">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
            Informasi Akun
          </p>
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-pumpkin text-lg font-bold text-white">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{user.name}</p>
              <p className="mt-1 flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
                {role === 'admin' ? 'Admin Operasional' : 'Pemilik usaha'}
                <Badge tone="green">• Aktif</Badge>
              </p>
            </div>
          </div>
        </Card>
        {fields}
        {role === 'admin' && note}
        <div className="mt-auto space-y-3">
          {editButton}
          <Button variant="dangerOutline" className="w-full" onClick={() => setConfirmOpen(true)}>
            <LogOut className="h-4 w-4" aria-hidden />
            Keluar
          </Button>
        </div>
        {dialog}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="space-y-4">
        <p className="text-[11px] font-bold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Informasi Akun
        </p>
        {identity}
        {fields}
        {role === 'admin' && note}
        {editButton}
      </Card>

      <Card>
        <h2 className="font-semibold">Sesi Akun</h2>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          Keluar untuk mengakhiri sesi pada perangkat ini.
        </p>
        <Button variant="dangerOutline" className="mt-4 w-full" onClick={() => setConfirmOpen(true)}>
          <LogOut className="h-4 w-4" aria-hidden />
          Keluar
        </Button>
      </Card>

      {dialog}
    </div>
  )
}