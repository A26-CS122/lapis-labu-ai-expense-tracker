import { useEffect, useRef, useState } from 'react'
import { Bell, BellOff, Camera, Check, CircleCheck, Clock, Volume2, VolumeX } from 'lucide-react'
import { useNotifications } from '../context/NotificationContext'
import { useToast } from '../context/ToastContext'
import { Card } from '../components/ui/Card'
import {
    setSuaraNotifikasi,
    siapkanSuara,
    tesSuara,
    useSuaraNotifikasi,
} from '../lib/notifSound'

const TYPE_ICON = { reminder: Bell, receipt: Camera, summary: CircleCheck }

export default function NotificationsPage() {
    const {
        items,
        unreadCount,
        reminderEnabled,
        markAllRead,
        markAsRead,
        setReminderEnabled,
    } = useNotifications()
    const toast = useToast()
    const [tab, setTab] = useState('all')
    const [updatingId, setUpdatingId] = useState(null)
    const suaraAktif = useSuaraNotifikasi()
    const visible = tab === 'unread' ? items.filter((item) => !item.read) : items

    const pillsScrollRef = useRef(null)
    const [scrollProgress, setScrollProgress] = useState(0)
    const [thumbRatio, setThumbRatio] = useState(0.55)

    useEffect(() => {
        const el = pillsScrollRef.current
        if (!el) return undefined

        function updateScrollBar() {
            const maxScroll = el.scrollWidth - el.clientWidth
            if (maxScroll <= 0) {
                setThumbRatio(1)
                setScrollProgress(0)
                return
            }
            setThumbRatio(Math.max(0.25, el.clientWidth / el.scrollWidth))
            setScrollProgress(el.scrollLeft / maxScroll)
        }

        updateScrollBar()
        el.addEventListener('scroll', updateScrollBar, { passive: true })
        window.addEventListener('resize', updateScrollBar)
        return () => {
            el.removeEventListener('scroll', updateScrollBar)
            window.removeEventListener('resize', updateScrollBar)
        }
    }, [])

    async function handleMarkAll() {
        try {
            await markAllRead()
        } catch {
            toast.error('Gagal memperbarui notifikasi')
        }
    }

    async function handleToggle() {
        siapkanSuara() // interaksi pertama membuka izin autoplay audio
        try {
            await setReminderEnabled(!reminderEnabled)
        } catch {
            toast.error('Gagal mengubah pengaturan')
        }
    }

    async function handleItemClick(item) {
        if (item.read || typeof markAsRead !== 'function' || updatingId === item.id) return
        setUpdatingId(item.id)
        try {
            await markAsRead(item.id)
        } catch {
            toast.error('Gagal memperbarui notifikasi')
        } finally {
            setUpdatingId(null)
        }
    }

    const tabClass = (active) =>
        `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 sm:gap-2 sm:px-4 ${active
            ? 'bg-pumpkin text-white shadow-xs'
            : 'bg-white text-neutral-600 ring-1 ring-black/10 hover:border-pumpkin/40 hover:text-pumpkin dark:bg-charcoal-card dark:text-neutral-300 dark:ring-white/10'
        }`

    const thumbWidthPct = thumbRatio * 100
    const thumbLeftPct = scrollProgress * (100 - thumbWidthPct)

    return (
        <div className="space-y-4 pb-2">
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

            <div className="animate-[fadeSlideUp_0.25s_ease-out_both] space-y-2.5">
                <Card className="group flex items-center gap-4 p-4 transition hover:ring-pumpkin/25">
                    <div
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-transform duration-300 group-hover:scale-105 ${reminderEnabled
                            ? 'bg-pumpkin/10 text-pumpkin'
                            : 'bg-neutral-200/70 text-neutral-500 dark:bg-white/10 dark:text-neutral-400'
                            }`}
                    >
                        {reminderEnabled ? (
                            <Bell className="h-5 w-5 transition-transform duration-300 group-hover:rotate-12" aria-hidden />
                        ) : (
                            <BellOff className="h-5 w-5" aria-hidden />
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold md:text-base">Pengingat Otomatis (Push Notification)</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {reminderEnabled ? 'Jadwal harian pukul 20.00 WITA · Aktif' : 'Jadwal harian pukul 20.00 WITA · Nonaktif'}
                        </p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={reminderEnabled}
                        aria-label="Pengingat otomatis"
                        onClick={handleToggle}
                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${reminderEnabled ? 'bg-pumpkin' : 'bg-neutral-300 dark:bg-white/20'
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all duration-200 ${reminderEnabled ? 'left-5.5' : 'left-0.5'}`}
                        />
                    </button>
                </Card>

                <Card className="p-4">
                    <div className="flex items-start gap-3">
                        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pumpkin/10 text-pumpkin">
                            {suaraAktif ? <Volume2 className="h-5 w-5" aria-hidden /> : <VolumeX className="h-5 w-5" aria-hidden />}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold md:text-base">Suara notifikasi</p>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        Bunyi pendek saat notifikasi baru masuk (hanya selama tab ini terbuka)
                                    </p>
                                </div>
                                <div className="ml-auto flex shrink-0 items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={tesSuara}
                                        className="rounded-lg px-2 py-1 text-xs font-semibold text-pumpkin ring-1 ring-pumpkin/30 transition hover:bg-pumpkin/10"
                                    >
                                        Tes suara
                                    </button>
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={suaraAktif}
                                        aria-label="Suara notifikasi"
                                        onClick={() => setSuaraNotifikasi(!suaraAktif)}
                                        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-200 ${suaraAktif ? 'bg-pumpkin' : 'bg-neutral-300 dark:bg-white/20'
                                            }`}
                                    >
                                        <span
                                            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all duration-200 ${suaraAktif ? 'left-5.5' : 'left-0.5'}`}
                                        />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {!reminderEnabled && (
                    <div
                        role="status"
                        className="flex animate-[fadeSlideUp_0.2s_ease-out_both] items-start gap-2.5 rounded-2xl bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900 ring-1 ring-amber-300/60 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-400/20"
                    >
                        <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
                        <p className="leading-relaxed">
                            Pengingat jam 20.00 WITA sedang nonaktif. Catatan pengeluaran harian perlu dicek manual.
                        </p>
                    </div>
                )}
            </div>

            <div className="animate-[fadeSlideUp_0.3s_ease-out_both] space-y-2">
                <div
                    ref={pillsScrollRef}
                    className="-mx-4 flex items-center justify-between gap-3 overflow-x-auto px-4 pb-0.5 scrollbar-none md:mx-0 md:px-0 md:pb-0"
                >
                    <div className="flex shrink-0 gap-1.5 sm:gap-2">
                        <button type="button" onClick={() => setTab('all')} className={tabClass(tab === 'all')}>
                            Semua
                            <span className="rounded-full bg-white/30 px-1.5 text-[10px]">{items.length}</span>
                        </button>
                        <button type="button" onClick={() => setTab('unread')} className={tabClass(tab === 'unread')}>
                            Belum Dibaca
                            <span className="rounded-full bg-pumpkin/15 px-1.5 text-[10px] text-pumpkin">{unreadCount}</span>
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={handleMarkAll}
                        disabled={unreadCount === 0}
                        className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-right text-xs font-semibold text-pumpkin transition hover:opacity-80 disabled:opacity-40"
                    >
                        <Check className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
                        Tandai semua dibaca
                    </button>
                </div>

                {/* Garis oren indikator geser pill notifikasi di mobile */}
                <div
                    aria-hidden
                    className="relative h-1 w-full overflow-hidden rounded-full bg-pumpkin/20 dark:bg-pumpkin/25 md:hidden"
                >
                    <div
                        style={{
                            width: `${thumbWidthPct}%`,
                            transform: `translateX(${(thumbLeftPct / thumbWidthPct) * 100}%)`,
                        }}
                        className="h-full rounded-full bg-pumpkin transition-transform duration-100 ease-out"
                    />
                </div>
            </div>

            {visible.length === 0 ? (
                <Card className="animate-[fadeSlideUp_0.35s_ease-out_both]">
                    <p className="py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                        {tab === 'unread' ? 'Semua notifikasi sudah dibaca.' : 'Tidak ada notifikasi.'}
                    </p>
                </Card>
            ) : (
                <ul className="space-y-3">
                    {visible.map((item, idx) => {
                        const Icon = TYPE_ICON[item.type] ?? Bell
                        const isClickableUnread = !item.read && typeof markAsRead === 'function'
                        return (
                            <li
                                key={item.id}
                                style={{ animationDelay: `${Math.min(idx * 45, 220)}ms` }}
                                onClick={() => handleItemClick(item)}
                                className={`group flex animate-[fadeSlideUp_0.35s_ease-out_both] gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:bg-charcoal-card dark:ring-white/10 ${item.read ? '' : 'border-l-4 border-pumpkin bg-pumpkin/2 dark:bg-pumpkin/4'
                                    } ${isClickableUnread ? 'cursor-pointer' : ''} ${updatingId === item.id ? 'opacity-60' : ''}`}
                            >
                                <div
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-transform duration-200 group-hover:scale-105 md:h-10 md:w-10 ${item.type === 'summary' ? 'bg-leaf/10 text-leaf' : 'bg-pumpkin/10 text-pumpkin'
                                        }`}
                                >
                                    <Icon className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-sm font-semibold md:text-base">{item.title}</p>
                                        {!item.read && (
                                            <span className="shrink-0 rounded-full bg-pumpkin/10 px-2 py-0.5 text-[10px] font-bold text-pumpkin">
                                                Baru
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                                        <Clock className="h-3 w-3" aria-hidden />
                                        {item.timeLabel}
                                    </p>
                                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 md:text-sm">{item.message}</p>
                                </div>
                                {!item.read && (
                                    <span
                                        className="mt-1.5 h-2 w-2 shrink-0 animate-pulse rounded-full bg-pumpkin"
                                        aria-label="Belum dibaca"
                                    />
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}

            <p className="text-center text-xs text-neutral-400">Menampilkan riwayat notifikasi push 7 hari terakhir</p>
        </div>
    )
}