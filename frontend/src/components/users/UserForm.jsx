import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import Button from '../ui/Button'
import { Badge } from '../ui/Card'
import { FormField, Input, Select } from '../ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { userService } from '../../services/userService'
import { validateUser } from '../../lib/validators'

export default function UserForm({
    initial,
    isEdit,
    self = false,
    cancelTo = '/pengguna',
    successTo = '/pengguna',
}) {
    const navigate = useNavigate()
    const toast = useToast()
    const { updateUser } = useAuth()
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
                const saved = await userService.update(initial.id, values)
                if (self) updateUser(saved)
                toast.success('Perubahan berhasil disimpan')
            } else {
                await userService.create(values)
                toast.success('Pengguna berhasil ditambahkan')
            }
            navigate(successTo)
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
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <form
                onSubmit={handleSubmit}
                noValidate
                className="min-w-0 space-y-4 md:rounded-2xl md:bg-white md:p-6 md:shadow-sm md:ring-1 md:ring-black/5 dark:md:bg-charcoal-card dark:md:ring-white/10"
            >
                <h2 className="hidden text-lg font-bold md:block">Informasi Pengguna</h2>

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

                <div className="grid gap-4 md:grid-cols-2">
                    <FormField label="Peran" htmlFor="role" required>
                        <Select
                            id="role"
                            value={values.role}
                            onChange={(e) => setField('role', e.target.value)}
                        >
                            <option value="admin">Admin</option>
                            <option value="owner">Owner</option>
                        </Select>
                    </FormField>

                    <FormField label="Status" htmlFor="status" required>
                        <Select
                            id="status"
                            value={values.status}
                            onChange={(e) => setField('status', e.target.value)}
                        >
                            <option value="aktif">Aktif</option>
                            <option value="nonaktif">Nonaktif</option>
                        </Select>
                    </FormField>
                </div>

                <FormField
                    label={isEdit ? 'Kata sandi baru (opsional)' : 'Kata sandi'}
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

                <div className="grid grid-cols-[1fr_2fr] gap-3 pt-2">
                    <Button variant="secondary" onClick={() => navigate(cancelTo)} disabled={submitting}>
                        Batal
                    </Button>
                    <Button type="submit" loading={submitting}>
                        {isEdit ? 'Simpan Perubahan' : 'Tambah Pengguna'}
                    </Button>
                </div>
            </form>

            <aside className="hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10 md:block">
                <h2 className="font-semibold">Informasi Akses</h2>
                <div className="mt-3 divide-y divide-black/5 dark:divide-white/10">
                    <div className="space-y-1.5 pb-3">
                        <Badge tone="gray">Admin</Badge>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300">Mencatat dan mengelola pengeluaran.</p>
                    </div>
                    <div className="space-y-1.5 pt-3">
                        <Badge tone="orange">Owner</Badge>
                        <p className="text-xs text-neutral-600 dark:text-neutral-300">Meninjau laporan dan mengelola akun.</p>
                    </div>
                </div>
            </aside>
        </div>
    )
}