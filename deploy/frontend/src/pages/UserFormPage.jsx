import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Eye, EyeOff, Info } from 'lucide-react'
import Button, { LinkButton } from '../components/ui/Button'
import { EmptyState, PageLoading } from '../components/ui/Feedback'
import { FormField, Input, Select } from '../components/ui/Field'
import { useToast } from '../context/ToastContext'
import { useQuery } from '../hooks/useQuery'
import { userService } from '../services/userService'
import { validateUser } from '../lib/validators'

function UserForm({ initial, isEdit }) {
  const navigate = useNavigate()
  const toast = useToast()
  const [values, setValues] = useState({
    name: initial?.name ?? '',
    email: initial?.email ?? '',
    role: initial?.role ?? 'admin',
    status: initial?.status ?? 'aktif',
    password: '',
  })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  function setField(name, value) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validateUser(values, { requirePassword: !isEdit })
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      if (isEdit) {
        await userService.update(initial.id, values)
        toast.success('Perubahan berhasil disimpan')
      } else {
        await userService.create(values)
        toast.success('Pengguna berhasil ditambahkan')
      }
      navigate('/pengguna')
    } catch (error) {
      if (error.code === 'EMAIL_TAKEN' || error.response?.status === 409) {
        setErrors({ email: 'Email sudah digunakan' })
      } else {
        toast.error('Gagal menyimpan, coba lagi')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-xl space-y-4">
      <FormField label="Nama lengkap" htmlFor="name" required error={errors.name}>
        <Input
          id="name"
          placeholder="Masukkan nama lengkap"
          value={values.name}
          error={errors.name}
          onChange={(e) => setField('name', e.target.value)}
        />
      </FormField>

      <FormField label="Email" htmlFor="email" required error={errors.email}>
        <Input
          id="email"
          type="email"
          placeholder="nama@lapislabu.id"
          value={values.email}
          error={errors.email}
          onChange={(e) => setField('email', e.target.value)}
        />
      </FormField>

      <FormField label="Peran" htmlFor="role" required>
        <Select id="role" value={values.role} onChange={(e) => setField('role', e.target.value)}>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
        </Select>
      </FormField>

      <FormField label="Status" htmlFor="status" required>
        <Select id="status" value={values.status} onChange={(e) => setField('status', e.target.value)}>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </Select>
      </FormField>

      <FormField
        label={isEdit ? 'Kata sandi baru (opsional)' : 'Kata sandi sementara'}
        htmlFor="password"
        required={!isEdit}
        error={errors.password}
      >
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder={isEdit ? 'Kosongkan jika tidak diubah' : 'Minimal 8 karakter'}
            className="pr-12"
            value={values.password}
            error={errors.password}
            onChange={(e) => setField('password', e.target.value)}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
      </FormField>

      <p className="text-xs text-neutral-500 dark:text-neutral-400">* Wajib diisi</p>
      <p className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
        <Info className="h-4 w-4 shrink-0" aria-hidden />
        Kata sandi dapat direset oleh Owner kapan saja.
      </p>

      <div className="grid grid-cols-[1fr_2fr] gap-3 pt-2">
        <Button variant="secondary" onClick={() => navigate('/pengguna')} disabled={submitting}>
          Batal
        </Button>
        <Button type="submit" loading={submitting}>
          {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
        </Button>
      </div>
    </form>
  )
}

export default function UserFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const { data, loading, error } = useQuery(`user-form-${id ?? 'new'}`, () =>
    isEdit ? userService.get(id) : Promise.resolve(null),
  )

  if (isEdit && loading) return <PageLoading />
  if (isEdit && (error || !data)) {
    return (
      <EmptyState
        title="Pengguna tidak ditemukan"
        action={<LinkButton to="/pengguna" variant="secondary">Kembali ke Pengguna</LinkButton>}
      />
    )
  }

  return <UserForm key={id ?? 'new'} initial={data} isEdit={isEdit} />
}