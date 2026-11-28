import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleAlert, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { USE_MOCK } from '../lib/env'
import Button from '../components/ui/Button'
import { FormField, Input } from '../components/ui/Field'
import ThemeToggle from '../components/layout/ThemeToggle'
import logo from '../assets/logo.jpeg'

function getErrorMessage(error) {
    if (error.code === 'INACTIVE') return 'Akun nonaktif. Hubungi Owner.'
    if (error.code === 'INVALID_CREDENTIALS' || error.response?.status === 401) {
        return 'Email atau kata sandi salah'
    }
    return 'Gagal masuk, coba lagi'
}

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [errors, setErrors] = useState({})
    const [serverError, setServerError] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)

    function setField(name, value) {
        setForm((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
        setServerError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        const found = {}
        if (!form.email.trim()) found.email = 'Email wajib diisi'
        if (!form.password) found.password = 'Kata sandi wajib diisi'
        setErrors(found)
        if (Object.keys(found).length) return

        setLoading(true)
        try {
            await login(form)
            navigate('/', { replace: true })
        } catch (error) {
            setServerError(getErrorMessage(error))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="relative grid min-h-screen place-items-center bg-cream p-4 text-charcoal dark:bg-charcoal dark:text-cream">
            <div className="absolute right-4 top-4">
                <ThemeToggle />
            </div>

            <div className="w-full max-w-sm">
                <div className="mb-6 flex flex-col items-center text-center">
                    <div className="mb-4 h-20 w-20 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                        <img src={logo} alt="Logo Fanny's Lapis Labu" className="h-full w-full object-contain p-1" />
                    </div>
                    <h1 className="text-2xl font-bold">Masuk ke Akun</h1>
                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                        Catat dan pantau pengeluaran usaha dengan mudah
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10"
                >
                    {serverError && (
                        <div role="alert" className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
                            <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
                            {serverError}
                        </div>
                    )}

                    <FormField label="Email" htmlFor="email" error={errors.email}>
                        <Input
                            id="email"
                            type="email"
                            autoComplete="username"
                            placeholder="nama@lapislabu.id"
                            value={form.email}
                            error={errors.email}
                            onChange={(e) => setField('email', e.target.value)}
                        />
                    </FormField>

                    <FormField label="Kata Sandi" htmlFor="password" error={errors.password}>
                        <div className="relative">
                            <Input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                placeholder="Masukkan kata sandi"
                                className="pr-12"
                                value={form.password}
                                error={errors.password}
                                onChange={(e) => setField('password', e.target.value)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((current) => !current)}
                                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-charcoal dark:hover:text-cream"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                    </FormField>

                    <Button type="submit" loading={loading} className="w-full">
                        Masuk
                    </Button>
                </form>

                {USE_MOCK && (
                    <div className="mt-4 rounded-xl border border-dashed border-pumpkin/50 bg-pumpkin/5 p-4 text-xs text-neutral-600 dark:text-neutral-300">
                        <p className="mb-1 font-semibold text-pumpkin">Akun uji (data tiruan)</p>
                        <p>Admin: rina@lapislabu.id</p>
                        <p>Owner: dewi@lapislabu.id</p>
                        <p>Nonaktif: budi@lapislabu.id</p>
                        <p className="mt-1">Kata sandi semuanya: password123</p>
                    </div>
                )}
            </div>
        </div>
    )
}