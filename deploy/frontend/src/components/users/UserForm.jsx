import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Trash2, TriangleAlert } from 'lucide-react'
import Button from '../ui/Button'
import { Badge } from '../ui/Card'
import { FormField, Input, Select } from '../ui/Field'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { userService } from '../../services/userService'
import { validateUser } from '../../lib/validators'

const FIELD_MAP = {
    nama: 'name',
    name: 'name',
    email: 'email',
    role: 'role',
    status: 'status',
    password: 'password',
    password_baru: 'password',
}

function normalizeRole(raw) {
    const val = String(raw ?? '').trim().toLowerCase()
    if (val === 'owner') return 'Owner'
    return 'Admin'
}

function normalizeStatus(raw) {
    const val = String(raw ?? '').trim().toLowerCase()
    if (val === 'nonaktif') return 'Nonaktif'
    return 'Aktif'
}

function extractBackendErrors(error) {
    const data = error?.response?.data
    const nextErrors = {}
    if (Array.isArray(data?.errors)) {
        for (const item of data.errors) {
            const key = FIELD_MAP[item?.field]
            if (key && item?.message && !nextErrors[key]) {
                nextErrors[key] = item.message
            }
        }
    }
    return nextErrors
}

function FullscreenCancelDialog({ open, onConfirm, onCancel }) {
    useEffect(() => {
        if (!open) return undefined
        function handleKey(event) {
            if (event.key === 'Escape') onCancel()
        }
        document.addEventListener('keydown', handleKey)
        return () => document.removeEventListener('keydown', handleKey)
    }, [open, onCancel])

    if (!open || typeof document === 'undefined') return null

    return createPortal(
        <div
            role="presentation"
            className="fixed inset-0 z-50 grid place-items-center p-4"
            style={{ backgroundColor: 'rgba(17, 17, 17, 0.55)', backdropFilter: 'blur(1px)' }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="cancel-dialog-title"
                className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl dark:bg-charcoal-card"
            >
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-danger/10 text-danger">
                    <Trash2 className="h-5 w-5" aria-hidden />
                </div>
                <h2
                    id="cancel-dialog-title"
                    className="text-lg font-bold text-neutral-900 dark:text-white"
                >
                    Batalkan perubahan?
                </h2>
                <div className="mt-3 text-sm text-neutral-600 dark:text-neutral-300">
                    <div className="flex items-start gap-2.5 rounded-xl bg-amber-500/10 p-3 text-left text-xs leading-relaxed text-neutral-700 dark:text-neutral-200">
                        <TriangleAlert
                            className="mt-0.5 h-4 w-4 shrink-0 animate-bounce text-amber-600 dark:text-amber-400"
                            aria-hidden
                        />
                        <p>
                            Data yang sudah kamu masukkan atau ubah belum disimpan dan akan hilang jika dibatalkan.
                        </p>
                    </div>
                </div>
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <Button type="button" variant="secondary" onClick={onCancel}>
                        Batal
                    </Button>
                    <Button type="button" variant="danger" onClick={onConfirm}>
                        Ya, Batalkan
                    </Button>
                </div>
            </div>
        </div>,
        document.body,
    )
}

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
    const initialValues = {
        name: initial?.name ?? initial?.nama ?? '',
        email: initial?.email ?? '',
        role: normalizeRole(initial?.role),
        status: normalizeStatus(initial?.status),
        password: '',
    }
    const [values, setValues] = useState(initialValues)
    const [errors, setErrors] = useState({})
    const [showPassword, setShowPassword] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [cancelDialogOpen, setCancelDialogOpen] = useState(false)

    const isDirty =
        values.name !== initialValues.name ||
        values.email !== initialValues.email ||
        values.role !== initialValues.role ||
        values.status !== initialValues.status ||
        values.password.trim().length > 0

    function handleCancelClick() {
        if (isDirty) {
            setCancelDialogOpen(true)
            return
        }
        navigate(cancelTo)
    }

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
            const statusCode = error?.response?.status
            const apiMessage = error?.response?.data?.message || error?.message

            if (error?.code === 'EMAIL_TAKEN' || statusCode === 409) {
                const msg = apiMessage || 'Email sudah digunakan'
                setErrors({ email: msg })
                toast.error(msg)
                return
            }

            if (statusCode === 400) {
                const mappedErrors = extractBackendErrors(error)
                if (Object.keys(mappedErrors).length > 0) {
                    setErrors(mappedErrors)
                } else if (apiMessage) {
                    const lowerMsg = apiMessage.toLowerCase()
                    if (lowerMsg.includes('role')) {
                        setErrors({ role: apiMessage })
                    } else if (lowerMsg.includes('nonaktif') || lowerMsg.includes('status')) {
                        setErrors({ status: apiMessage })
                    } else if (lowerMsg.includes('email')) {
                        setErrors({ email: apiMessage })
                    } else if (lowerMsg.includes('nama')) {
                        setErrors({ name: apiMessage })
                    }
                }
                toast.error(apiMessage || 'Periksa kembali data yang dimasukkan')
                return
            }

            toast.error(apiMessage || 'Gagal menyimpan, coba lagi')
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
                    <FormField label="Peran" htmlFor="role" required error={errors.role}>
                        <Select
                            id="role"
                            value={values.role}
                            error={errors.role}
                            onChange={(e) => setField('role', e.target.value)}
                        >
                            <option value="Admin">Admin</option>
                            <option value="Owner">Owner</option>
                        </Select>
                    </FormField>

                    <FormField label="Status" htmlFor="status" required error={errors.status}>
                        <Select
                            id="status"
                            value={values.status}
                            error={errors.status}
                            onChange={(e) => setField('status', e.target.value)}
                        >
                            <option value="Aktif">Aktif</option>
                            <option value="Nonaktif">Nonaktif</option>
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
                    <Button type="button" variant="secondary" onClick={handleCancelClick} disabled={submitting}>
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

            <FullscreenCancelDialog
                open={cancelDialogOpen}
                onConfirm={() => {
                    setCancelDialogOpen(false)
                    navigate(cancelTo)
                }}
                onCancel={() => setCancelDialogOpen(false)}
            />
        </div>
    )
}