import { useState } from 'react'
import { Lock, LogOut, Mail, ShieldCheck, Store } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABEL } from '../config/navigation'
import { getInitials } from '../lib/format'
import { Badge, Card } from '../components/ui/Card'
import Button from '../components/ui/Button'
import ConfirmDialog from '../components/ui/ConfirmDialog'

function ReadOnlyField({ label, value, icon: Icon }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-bold uppercase tracking-wide">{label}</p>
      <div className="flex items-center gap-3 rounded-xl border border-black/5 bg-[#f6efe3] px-4 py-3 text-sm dark:border-white/10 dark:bg-white/5">
        <Icon className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
        <span className="flex-1">{value}</span>
        <Lock className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden />
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const { user, role, logout } = useAuth()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Card className="border-b-4 border-pumpkin/60">
        <p className="mb-3 text-xs font-bold uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Informasi Akun
        </p>
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-pumpkin text-lg font-bold text-white">
            {getInitials(user.name)}
          </div>
          <div>
            <p className="text-xl font-bold">{user.name}</p>
            <p className="mt-1 flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
              {role === 'admin' ? 'Admin Operasional' : 'Pemilik usaha'}
              <Badge tone="green">Aktif</Badge>
            </p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <ReadOnlyField label="Email" value={user.email} icon={Mail} />
        <ReadOnlyField label="Peran" value={ROLE_LABEL[role]} icon={ShieldCheck} />
        <ReadOnlyField label="Usaha" value="Lapis Labu Samarinda" icon={Store} />
      </div>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">
        {role === 'admin' ? 'Akun dikelola oleh Owner.' : 'Email, peran, dan usaha tidak dapat diubah.'}
      </p>

      <Button variant="dangerOutline" className="w-full" onClick={() => setConfirmOpen(true)}>
        <LogOut className="h-4 w-4" aria-hidden />
        Keluar
      </Button>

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
    </div>
  )
}