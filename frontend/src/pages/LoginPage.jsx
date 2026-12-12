import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CircleAlert, Eye, EyeOff, Lock, Mail, Pause, Play, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { firstName } from '../lib/format'
import Button from '../components/ui/Button'
import { FormField, Input } from '../components/ui/Field'
import ThemeToggle from '../components/layout/ThemeToggle'
import brandLogo from '../assets/logo.jpeg'
import mobileBannerImg from '../assets/mobile-banner.jpg'

const EXIT_ANIMATION_MS = 520

function getErrorMessage(error) {
    if (error.code === 'INACTIVE') return 'Akun nonaktif. Hubungi Owner.'
    if (error.code === 'INVALID_CREDENTIALS' || error.response?.status === 401) {
        return 'Email atau kata sandi salah'
    }
    return 'Gagal masuk, coba lagi'
}

function CutePumpkin({ className = 'w-10 h-10' }) {
    return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
            <path
                d="M31 15C31 10 35 7 39 8C37 11 36 13 36 16"
                stroke="#4D8B31"
                strokeWidth="3.5"
                strokeLinecap="round"
            />
            <path d="M35 13C40 11 44 13 43 16C39 16 37 15 35 13Z" fill="#4D8B31" />
            <ellipse cx="20" cy="36" rx="11" ry="17" fill="#F69833" />
            <ellipse cx="44" cy="36" rx="11" ry="17" fill="#F69833" />
            <ellipse cx="32" cy="36" rx="12" ry="18" fill="#F08519" />
            <path
                d="M25 19C21 28 21 44 25 53M39 19C43 28 43 44 39 53"
                stroke="#D96B08"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <circle cx="27" cy="35" r="2" fill="#3D2612" />
            <circle cx="37" cy="35" r="2" fill="#3D2612" />
            <path
                d="M29.5 39.5C30.8 41 33.2 41 34.5 39.5"
                stroke="#3D2612"
                strokeWidth="2"
                strokeLinecap="round"
            />
            <ellipse cx="23.5" cy="38" rx="2.2" ry="1.3" fill="#FDBA74" opacity="0.8" />
            <ellipse cx="40.5" cy="38" rx="2.2" ry="1.3" fill="#FDBA74" opacity="0.8" />
        </svg>
    )
}

function MobileWavePhotoHeader() {
    return (
        <div className="relative h-64 w-full shrink-0 overflow-hidden sm:h-72 md:h-80 xl:hidden">
            <img
                src={mobileBannerImg}
                alt="Aneka Lapis Labu Samarinda"
                className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105 dark:brightness-75"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-cream via-cream/65 to-transparent sm:h-24 dark:from-charcoal dark:via-charcoal/75" />

            <svg
                viewBox="0 0 1440 140"
                preserveAspectRatio="none"
                className="pointer-events-none absolute -bottom-px left-0 h-12 w-full fill-cream sm:h-14 md:h-16 dark:fill-charcoal"
                aria-hidden="true"
            >
                <path d="M0,36 C480,138 960,138 1440,36 L1440,140 L0,140 Z" />
            </svg>
        </div>
    )
}

const ALL_8_PRODUCTS = [
    {
        title: 'Original Pandan',
        src: '/products/original-pandan.jpg',
        layers: ['#F59E0B', '#FDE68A', '#65A30D'],
    },
    {
        title: 'Trio Keju Coklat Tiramisu',
        src: '/products/trio-keju-coklat-tiramisu.jpg',
        layers: ['#FEF3C7', '#78350F', '#D97706'],
    },
    {
        title: 'Keju Coklat Pandan',
        src: '/products/keju-coklat-pandan.jpg',
        layers: ['#451A03', '#F59E0B', '#65A30D'],
    },
    {
        title: 'Keju Meses Pandan',
        src: '/products/keju-meses-pandan.jpg',
        layers: ['#FFFBEB', '#F59E0B', '#65A30D'],
    },
    {
        title: 'Triple Coklat Oreo',
        src: '/products/triple-coklat-oreo.jpg',
        layers: ['#292524', '#78350F', '#F59E0B'],
    },
    {
        title: 'Keju Coklat Oreo Pandan',
        src: '/products/keju-coklat-oreo-pandan.jpg',
        layers: ['#FEF3C7', '#292524', '#65A30D'],
    },
    {
        title: 'Red Velvet Chocomaltine',
        src: '/products/red-velvet-chocomaltine.jpg',
        layers: ['#451A03', '#F59E0B', '#B91C1C'],
    },
    {
        title: 'Red Velvet Matcha',
        src: '/products/red-velvet-matcha.jpg',
        layers: ['#65A30D', '#F59E0B', '#DC2626'],
    },
]

const CARD_SLOTS = [
    { rotate: '-rotate-3', deg: '-3deg', anim: 'animate-float-slow' },
    { rotate: 'rotate-2', deg: '2deg', anim: 'animate-float-delayed' },
    { rotate: 'rotate-3', deg: '3deg', anim: 'animate-float-delayed' },
    { rotate: '-rotate-2', deg: '-2deg', anim: 'animate-float-slow' },
]

function ProductPolaroid({ item, slot }) {
    const [failedSrc, setFailedSrc] = useState(null)
    const imgError = failedSrc === item.src
    return (
        <div
            style={{ '--tw-rotate': slot.deg }}
            className={`group rounded-2xl bg-white p-2.5 shadow-md ring-1 ring-black/5 transition-all duration-300 hover:z-10 hover:scale-105 hover:shadow-xl dark:bg-charcoal-card dark:ring-white/10 ${slot.rotate} ${slot.anim}`}
        >
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-amber-50 dark:bg-neutral-800">
                {!imgError ? (
                    <img
                        src={item.src}
                        alt={item.title}
                        onError={() => setFailedSrc(item.src)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-linear-to-br from-amber-100 to-orange-100 p-3 dark:from-neutral-800 dark:to-neutral-900">
                        <div className="w-24 space-y-1 rounded-lg bg-white/80 p-2 shadow-sm dark:bg-neutral-900/70">
                            {item.layers.map((color, i) => (
                                <div key={i} className="h-2.5 w-full rounded-full" style={{ backgroundColor: color }} />
                            ))}
                        </div>
                    </div>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-full bg-linear-to-t from-black/75 via-black/45 to-transparent px-2.5 py-2 transition-transform duration-300 group-hover:translate-y-0">
                    <p className="truncate text-[11px] font-semibold text-white">{item.title}</p>
                </div>
            </div>
        </div>
    )
}

function DesktopShowcasePanel() {
    const [pageIndex, setPageIndex] = useState(0)
    const [paused, setPaused] = useState(false)

    useEffect(() => {
        if (paused) return undefined
        const timer = setInterval(() => {
            setPageIndex((prev) => (prev === 0 ? 1 : 0))
        }, 4200)
        return () => clearInterval(timer)
    }, [paused])

    const visibleCards = ALL_8_PRODUCTS.slice(pageIndex * 4, pageIndex * 4 + 4)

    return (
        <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative hidden overflow-hidden bg-linear-to-br from-[#FFF3E0] via-[#FDE8C8] to-[#FAD7A0] p-9 xl:flex xl:flex-col xl:justify-between dark:from-[#231F1B] dark:via-[#2B241E] dark:to-[#332A22]"
        >
            <CutePumpkin className="animate-float-slow pointer-events-none absolute -left-3 top-8 h-14 w-14 -rotate-12 opacity-65" />
            <CutePumpkin className="animate-float-delayed pointer-events-none absolute right-7 top-7 h-12 w-12 rotate-12 opacity-70" />
            <CutePumpkin className="animate-float-slow pointer-events-none absolute -bottom-2 left-6 h-12 w-12 -rotate-6 opacity-55" />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-pumpkin/20 blur-3xl"
            />

            <div className="relative z-10 max-w-md">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-pumpkin shadow-xs backdrop-blur-xs dark:bg-charcoal-card/90">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                    Aneka Varian Lapis Labu
                </div>
                <div className="mt-3 overflow-hidden">
                    <h2 className="animate-[maskRevealUp_0.55s_cubic-bezier(0.22,1,0.36,1)_0.08s_both] text-3xl font-extrabold leading-tight text-charcoal dark:text-cream">
                        Manisnya{' '}
                        <span className="relative inline-block px-1.5 text-pumpkin">
                            <span
                                aria-hidden="true"
                                className="animate-[highlighterWipe_0.65s_cubic-bezier(0.22,1,0.36,1)_0.28s_both] absolute inset-x-0 bottom-0.5 top-1 -z-10 origin-left rounded-md bg-pumpkin/20 dark:bg-pumpkin/30"
                            />
                            Lapis Labu
                        </span>
                        , Rapi Catatan Usahanya.
                    </h2>
                </div>
                <div className="mt-1.5 overflow-hidden">
                    <p className="animate-[maskRevealUp_0.55s_cubic-bezier(0.22,1,0.36,1)_0.2s_both] text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                        Kelola belanja bahan baku dan laporan pengeluaran harian usaha dengan mudah.
                    </p>
                </div>
            </div>

            <div
                key={pageIndex}
                className="relative z-10 my-5 grid animate-[fadeSlideUp_0.4s_ease-out_both] grid-cols-2 gap-4 px-1"
            >
                {visibleCards.map((item, idx) => (
                    <ProductPolaroid key={`${pageIndex}-${item.title}`} item={item} slot={CARD_SLOTS[idx]} />
                ))}
            </div>

            <div className="relative z-10 flex items-center justify-center gap-3 pt-1">
                <div className="flex items-center gap-2.5" role="tablist" aria-label="Slide galeri">
                    {[0, 1].map((idx) => (
                        <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={pageIndex === idx}
                            aria-label={`Slide ${idx + 1}`}
                            onClick={() => setPageIndex(idx)}
                            className={`h-2.5 rounded-full transition-all duration-300 ${pageIndex === idx
                                ? 'w-7 bg-pumpkin shadow-xs'
                                : 'w-2.5 bg-pumpkin/35 hover:bg-pumpkin/60'
                                }`}
                        />
                    ))}
                </div>
                <button
                    type="button"
                    onClick={() => setPaused((p) => !p)}
                    aria-label={paused ? 'Putar otomatis galeri' : 'Jeda otomatis galeri'}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/75 text-neutral-600 transition hover:bg-white hover:text-pumpkin dark:bg-charcoal-card/80 dark:text-neutral-300"
                >
                    {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                </button>
            </div>
        </div>
    )
}

export default function LoginPage() {
    const { login } = useAuth()
    const toast = useToast()
    const navigate = useNavigate()
    const [form, setForm] = useState({ email: '', password: '' })
    const [errors, setErrors] = useState({})
    const [serverError, setServerError] = useState('')
    const [errorTick, setErrorTick] = useState(0)
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [isExiting, setIsExiting] = useState(false)
    const exitTimeoutRef = useRef(null)

    useEffect(() => {
        const fontId = 'londrina-solid-font'
        if (!document.getElementById(fontId)) {
            const link = document.createElement('link')
            link.id = fontId
            link.rel = 'stylesheet'
            link.href = 'https://fonts.googleapis.com/css2?family=Londrina+Solid:wght@400;900&display=swap'
            document.head.appendChild(link)
        }
    }, [])

    useEffect(() => {
        return () => {
            if (exitTimeoutRef.current) clearTimeout(exitTimeoutRef.current)
        }
    }, [])

    function setField(name, value) {
        setForm((current) => ({ ...current, [name]: value }))
        setErrors((current) => ({ ...current, [name]: undefined }))
        setServerError('')
    }

    async function handleSubmit(event) {
        event.preventDefault()
        if (isExiting) return

        const found = {}
        if (!form.email.trim()) found.email = 'Email wajib diisi'
        if (!form.password) found.password = 'Kata sandi wajib diisi'
        setErrors(found)
        if (Object.keys(found).length) {
            setErrorTick((t) => t + 1)
            return
        }

        setLoading(true)
        try {
            const authResult = await login(form)
            const rawName =
                authResult?.user?.name ??
                authResult?.name ??
                form.email.split('@')[0] ??
                'Pengguna'
            const nama = firstName(rawName) || rawName
            toast.success(`Selamat datang, ${nama}!`)
            setIsExiting(true)
            exitTimeoutRef.current = setTimeout(() => {
                navigate('/', { replace: true })
            }, EXIT_ANIMATION_MS)
        } catch (error) {
            setServerError(getErrorMessage(error))
            setErrorTick((t) => t + 1)
            setLoading(false)
        }
    }

    return (
        <div
            className={`relative flex min-h-dvh flex-col justify-start overflow-x-hidden bg-cream text-charcoal shadow-[12px_0_32px_rgba(0,0,0,0.12)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] xl:flex-row xl:items-center xl:justify-center xl:p-8 dark:bg-charcoal dark:text-cream ${isExiting ? 'pointer-events-none -translate-x-full' : 'translate-x-0'
                }`}
        >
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
                @keyframes springPop {
                    0% {
                        opacity: 0;
                        transform: translateY(14px) scale(0.84);
                    }
                    60% {
                        opacity: 1;
                        transform: translateY(-3px) scale(1.04);
                    }
                    82% {
                        transform: translateY(1px) scale(0.98);
                    }
                    100% {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                    }
                }
                @keyframes maskRevealUp {
                    from {
                        opacity: 0;
                        transform: translateY(110%);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }
                @keyframes highlighterWipe {
                    from {
                        transform: scaleX(0);
                    }
                    to {
                        transform: scaleX(1);
                    }
                }
                @keyframes gentleShake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-4px); }
                    75% { transform: translateX(4px); }
                }
            `}</style>

            <MobileWavePhotoHeader />

            <div className="absolute right-4 top-4 z-20 xl:right-8 xl:top-8">
                <ThemeToggle />
            </div>

            <div className="relative z-10 -mt-12 flex w-full flex-1 flex-col justify-start px-5 pb-10 sm:-mt-14 md:-mt-16 md:px-10 md:pb-12 xl:mt-0 xl:grid xl:max-w-5xl xl:flex-none xl:grid-cols-2 xl:overflow-hidden xl:rounded-3xl xl:bg-white xl:p-0 xl:shadow-2xl xl:ring-1 xl:ring-black/5 dark:xl:bg-charcoal-card dark:xl:ring-white/10">
                <DesktopShowcasePanel />

                <div className="flex flex-1 flex-col justify-start pt-0 xl:my-auto xl:flex-none xl:justify-center xl:bg-white xl:p-10 dark:xl:bg-charcoal-card">
                    <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-between sm:max-w-md md:max-w-xl lg:max-w-2xl xl:block xl:max-w-sm xl:flex-none">
                        <div className="animate-[fadeSlideUp_0.35s_ease-out_both]">
                            <div className="mb-6 flex flex-col items-center text-center md:mb-8">
                                <div className="animate-[springPop_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0.04s_both] mb-2.5 grid h-20 w-20 place-items-center overflow-hidden rounded-full bg-white p-1 shadow-md ring-2 ring-pumpkin/30 transition-transform duration-300 hover:scale-105 hover:ring-pumpkin sm:h-24 sm:w-24 md:h-28 md:w-28 xl:h-20 xl:w-20">
                                    <img
                                        src={brandLogo}
                                        alt="Logo Fanny's Lapis Labu"
                                        className="h-full w-full rounded-full object-contain"
                                    />
                                </div>
                                <h1
                                    style={{ fontFamily: "'Londrina Solid', sans-serif" }}
                                    className="text-[38px] font-semibold leading-[1.05] tracking-wide sm:text-[46px] md:text-[54px] xl:text-[32px]"
                                >
                                    <span className="animate-[springPop_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0.12s_both] block">
                                        Catat
                                    </span>
                                    <span className="animate-[springPop_0.55s_cubic-bezier(0.34,1.56,0.64,1)_0.22s_both] block">
                                        Pengeluaran
                                    </span>
                                </h1>
                                <div className="mt-3 overflow-hidden sm:mt-3.5 md:mt-4 xl:mt-2">
                                    <p className="animate-[maskRevealUp_0.5s_cubic-bezier(0.22,1,0.36,1)_0.3s_both] text-lg font-medium text-neutral-500 sm:text-xl md:text-2xl xl:text-sm dark:text-neutral-400">
                                        Lapis Labu Samarinda
                                    </p>
                                </div>
                            </div>

                            <form
                                key={errorTick}
                                onSubmit={handleSubmit}
                                noValidate
                                className={`space-y-6 sm:space-y-7 md:space-y-8 xl:space-y-4 ${errorTick > 0 ? 'animate-[gentleShake_0.28s_ease-in-out]' : ''
                                    }`}
                            >
                                <div className="mb-4 sm:mb-5 md:mb-6 xl:mb-2">
                                    <h2 className="text-base font-bold md:text-lg xl:text-base">Masuk ke Akun</h2>
                                    <p className="mt-1.5 text-xs text-neutral-500 sm:mt-2 md:text-sm xl:text-xs dark:text-neutral-400">
                                        Silakan masuk menggunakan email dan kata sandi Anda
                                    </p>
                                </div>

                                {serverError && (
                                    <div
                                        role="alert"
                                        className="flex items-center gap-2 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger"
                                    >
                                        <CircleAlert className="h-4 w-4 shrink-0" aria-hidden />
                                        {serverError}
                                    </div>
                                )}

                                <FormField label="Email" htmlFor="email" required error={errors.email}>
                                    <Input
                                        id="email"
                                        type="email"
                                        icon={Mail}
                                        autoComplete="username"
                                        placeholder="nama@lapislabu.id"
                                        value={form.email}
                                        error={errors.email}
                                        onChange={(e) => setField('email', e.target.value)}
                                    />
                                </FormField>

                                <FormField label="Kata Sandi" htmlFor="password" required error={errors.password}>
                                    <div className="relative">
                                        <Input
                                            id="password"
                                            type={showPassword ? 'text' : 'password'}
                                            icon={Lock}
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
                                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral-400 transition hover:scale-110 hover:text-charcoal dark:hover:text-cream"
                                        >
                                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </FormField>

                                <Button type="submit" loading={loading} className="mt-6 w-full sm:mt-7 md:mt-8 xl:mt-4">
                                    Masuk
                                </Button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}