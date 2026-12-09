import { useState } from 'react'
import {
  CircleAlert,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  SquarePen,
  Store,
  TriangleAlert,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { ROLE_LABEL } from '../config/navigation'
import { getInitials } from '../lib/format'
import { Card } from '../components/ui/Card'
import Button, { LinkButton } from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'

function ReadOnlyField({ label, value, icon: Icon }) {
  return (
    <div className="group -mx-2 rounded-xl border-b border-black/5 px-2 py-2.5 transition-colors duration-200 last:border-b-0 hover:bg-cream/70 dark:border-white/10 dark:hover:bg-white/5">
      <p className="text-xs font-medium text-neutral-400 dark:text-neutral-500">{label}</p>
      <div className="mt-1 flex items-center gap-3 text-sm font-medium text-charcoal dark:text-cream">
        <Icon
          className="h-4 w-4 shrink-0 text-pumpkin transition-transform duration-200 group-hover:scale-110"
          aria-hidden
        />
        <span className="min-w-0 flex-1 truncate">{value}</span>
        <Lock
          className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-colors duration-200 group-hover:text-neutral-600 dark:group-hover:text-neutral-200"
          aria-hidden
        />
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, role, logout } = useAuth()
  const isMobile = useMediaQuery('(max-width: 767px)')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  async function handleConfirmLogout() {
    setLoggingOut(true)
    try {
      await logout()
      setConfirmOpen(false)
    } finally {
      setLoggingOut(false)
    }
  }

  const animationStyles = (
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
  )

  const pumpkinCard = (
    <div className="group relative animate-[fadeSlideUp_0.25s_ease-out_both] overflow-hidden rounded-3xl bg-linear-to-br from-pumpkin to-[#e0740e] p-5 text-white shadow-sm transition-shadow duration-300 hover:shadow-md sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15 blur-xl transition-transform duration-500 group-hover:scale-125"
      />
      <p className="relative z-10 text-[11px] font-bold uppercase tracking-wider text-white/85">
        Informasi Akun
      </p>
      <div className="relative z-10 mt-3.5 flex items-center gap-4">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-lg font-extrabold text-pumpkin shadow-xs ring-2 ring-white/40 transition-transform duration-300 group-hover:scale-105 group-hover:ring-white">
          {getInitials(user.name)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-bold text-white">{user.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/95 sm:text-sm">
            <span>{role === 'admin' ? 'Admin Operasional' : 'Pemilik usaha'}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-leaf shadow-2xs">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-leaf" aria-hidden />
              Aktif
            </span>
          </div>
        </div>
      </div>
    </div>
  )

  const fields = (
    <div className="space-y-2">
      <ReadOnlyField label="Email" value={user.email} icon={Mail} />
      <ReadOnlyField label="Peran" value={ROLE_LABEL[role]} icon={ShieldCheck} />
      <ReadOnlyField label="Usaha" value="Lapis Labu Samarinda" icon={Store} />
    </div>
  )

  const note = (
    <p className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
      <CircleAlert className="h-3.5 w-3.5 shrink-0 text-pumpkin" aria-hidden />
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
      loading={loggingOut}
      onConfirm={handleConfirmLogout}
      onCancel={() => setConfirmOpen(false)}
    >
      <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-neutral-700 dark:text-neutral-200">
        <TriangleAlert
          className="mt-0.5 h-4 w-4 shrink-0 animate-bounce text-amber-600 dark:text-amber-400"
          aria-hidden
        />
        <p>Kamu perlu masuk lagi untuk memakai aplikasi.</p>
      </div>
    </ConfirmDialog>
  )

  if (isMobile) {
    return (
      <div className="flex min-h-[calc(100dvh-13rem)] flex-col gap-4">
        {animationStyles}
        {pumpkinCard}
        <div className="flex flex-1 animate-[fadeSlideUp_0.35s_ease-out_both] flex-col justify-between gap-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10">
          <div className="space-y-4">
            {fields}
            {role === 'admin' && note}
          </div>
          <div className="space-y-3 pt-2">
            {editButton}
            <Button variant="dangerOutline" className="w-full" onClick={() => setConfirmOpen(true)}>
              <LogOut className="h-4 w-4" aria-hidden />
              Keluar
            </Button>
          </div>
        </div>
        {dialog}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px]">
      {animationStyles}
      <div className="space-y-4">
        {pumpkinCard}
        <div className="animate-[fadeSlideUp_0.35s_ease-out_both] space-y-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10">
          {fields}
          {role === 'admin' && note}
          {editButton}
        </div>
      </div>

      <Card className="animate-[fadeSlideUp_0.42s_ease-out_both] rounded-3xl bg-white transition-shadow duration-300 hover:shadow-md dark:bg-charcoal-card">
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