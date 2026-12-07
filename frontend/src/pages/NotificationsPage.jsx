import { useState } from 'react'
import { Bell, BellOff, Camera, Check, CircleCheck, Clock } from 'lucide-react'
import { useNotifications } from '../context/NotificationContext'
import { useToast } from '../context/ToastContext'
import { Card } from '../components/ui/Card'

const TYPE_ICON = { reminder: Bell, receipt: Camera, summary: CircleCheck }

export default function NotificationsPage() {
    const { items, unreadCount, reminderEnabled, markAllRead, setReminderEnabled } = useNotifications()
    const toast = useToast()
    const [tab, setTab] = useState('all')
    const visible = tab === 'unread' ? items.filter((item) => !item.read) : items

    async function handleMarkAll() {
        try {
            await markAllRead()
        } catch {
            toast.error('Gagal memperbarui notifikasi')
        }
    }

    async function handleToggle() {
        try {
            await setReminderEnabled(!reminderEnabled)
        } catch {
            toast.error('Gagal mengubah pengaturan')
        }
    }

    const tabClass = (active) =>
        `inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition sm:gap-2 sm:px-4 ${active
            ? 'bg-pumpkin text-white'
            : 'bg-white text-neutral-600 ring-1 ring-black/10 dark:bg-charcoal-card dark:text-neutral-300 dark:ring-white/10'
        }`

    return (
        <div className="space-y-4 pb-2">
            <style>{`
                @media (max-width: 376px) {
                    .notif-toolbar-scroll {
                        overflow-x: scroll;
                        scrollbar-width: thin;
                        scrollbar-color: #F08519 rgba(240, 133, 25, 0.16);
                    }
                    .notif-toolbar-scroll::-webkit-scrollbar {
                        display: block;
                        height: 6px;
                    }
                    .notif-toolbar-scroll::-webkit-scrollbar-track {
                        background: rgba(240, 133, 25, 0.14);
                        border-radius: 9999px;
                    }
                    .notif-toolbar-scroll::-webkit-scrollbar-thumb {
                        background-color: #F08519;
                        border-radius: 9999px;
                    }
                }
            `}</style>

            <div className="space-y-2.5">
                <Card className="flex items-center gap-4 p-4">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pumpkin/10 text-pumpkin">
                        <Bell className="h-5 w-5" aria-hidden />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold md:text-base">Pengingat Otomatis (Push Notification)</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Jadwal harian pukul 20.00 WITA</p>
                    </div>
                    <button
                        type="button"
                        role="switch"
                        aria-checked={reminderEnabled}
                        aria-label="Pengingat otomatis"
                        onClick={handleToggle}
                        className={`relative h-7 w-12 shrink-0 rounded-full transition ${reminderEnabled ? 'bg-pumpkin' : 'bg-neutral-300 dark:bg-white/20'
                            }`}
                    >
                        <span
                            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${reminderEnabled ? 'left-5.5' : 'left-0.5'}`}
                        />
                    </button>
                </Card>

                {!reminderEnabled && (
                    <div
                        role="status"
                        className="flex items-start gap-2.5 rounded-2xl bg-amber-50/90 px-3.5 py-2.5 text-xs text-amber-900 ring-1 ring-amber-300/60 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-400/20"
                    >
                        <BellOff className="mt-0.5 h-4 w-4 shrink-0 text-pumpkin" aria-hidden />
                        <p className="leading-relaxed">
                            Pengingat jam 20.00 WITA sedang nonaktif. Catatan pengeluaran harian perlu dicek manual.
                        </p>
                    </div>
                )}
            </div>

            <div className="notif-toolbar-scroll flex items-center justify-between gap-2 max-[376px]:gap-5 max-[376px]:pb-2 max-[376px]:pr-6">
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
                    className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-right text-xs font-semibold text-pumpkin disabled:opacity-40"
                >
                    <Check className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
                    Tandai semua dibaca
                </button>
            </div>

            {visible.length === 0 ? (
                <Card>
                    <p className="py-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                        Tidak ada notifikasi.
                    </p>
                </Card>
            ) : (
                <ul className="space-y-3">
                    {visible.map((item) => {
                        const Icon = TYPE_ICON[item.type] ?? Bell
                        return (
                            <li
                                key={item.id}
                                className={`flex gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5 dark:bg-charcoal-card dark:ring-white/10 ${item.read ? '' : 'border-l-4 border-pumpkin'
                                    }`}
                            >
                                <div
                                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full md:h-10 md:w-10 ${item.type === 'summary' ? 'bg-leaf/10 text-leaf' : 'bg-pumpkin/10 text-pumpkin'
                                        }`}
                                >
                                    <Icon className="h-4 w-4 md:h-5 md:w-5" aria-hidden />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold md:text-base">{item.title}</p>
                                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                                        <Clock className="h-3 w-3" aria-hidden />
                                        {item.timeLabel}
                                    </p>
                                    <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300 md:text-sm">{item.message}</p>
                                </div>
                                {!item.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-pumpkin" aria-label="Belum dibaca" />}
                            </li>
                        )
                    })}
                </ul>
            )}

            <p className="text-center text-xs text-neutral-400">Menampilkan riwayat notifikasi push 7 hari terakhir</p>
        </div>
    )
}