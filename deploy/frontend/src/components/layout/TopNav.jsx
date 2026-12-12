import { Bell, ChevronLeft } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import { getPageTitle, ROLE_LABEL } from '../../config/navigation'
import ThemeToggle from './ThemeToggle'

export default function TopNav() {
    const { role } = useAuth()
    const { unreadCount } = useNotifications()
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const onNotifications = pathname === '/notifikasi'
    const pageTitle = getPageTitle(pathname, role)

    return (
        <header className="sticky top-0 z-40 overflow-visible border-b border-black/5 bg-cream dark:border-white/10 dark:bg-charcoal">
            <div className="flex items-center justify-between gap-2.5 px-4 py-3 xl:px-8">
                <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    {onNotifications && (
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            aria-label="Kembali"
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-black/5 transition hover:bg-cream dark:bg-charcoal-card dark:ring-white/10"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>
                    )}
                    <div className="min-w-0 flex-1">
                        <h1 className="truncate text-lg font-bold leading-snug sm:whitespace-normal sm:text-xl md:text-2xl md:leading-tight">
                            {pageTitle}
                        </h1>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                            Lapis Labu Samarinda / {ROLE_LABEL[role]}
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {role === 'admin' && (
                        <div className={`group relative ${onNotifications ? 'hidden md:inline-flex' : 'inline-flex'}`}>
                            <Link
                                to="/notifikasi"
                                aria-label={unreadCount > 0 ? 'Notifikasi (ada yang belum dibaca)' : 'Notifikasi'}
                                className={`relative grid h-9 w-9 place-items-center rounded-full shadow-sm ring-1 transition sm:h-10 sm:w-10 ${onNotifications
                                    ? 'bg-pumpkin/10 text-pumpkin ring-pumpkin/40'
                                    : 'bg-white text-charcoal ring-black/5 hover:bg-cream dark:bg-charcoal-card dark:text-cream dark:ring-white/10 dark:hover:bg-charcoal'
                                    }`}
                            >
                                <Bell className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden />
                                {unreadCount > 0 && (
                                    <span
                                        aria-hidden
                                        className="absolute right-2 top-2 h-2 w-2 rounded-full bg-pumpkin ring-2 ring-white dark:ring-charcoal-card"
                                    />
                                )}
                            </Link>
                            <span
                                role="tooltip"
                                className="pointer-events-none absolute top-full right-0 mt-1.5 whitespace-nowrap rounded-lg bg-charcoal px-2.5 py-1 text-[11px] font-medium text-cream opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 dark:bg-cream dark:text-charcoal"
                            >
                                Notifikasi
                            </span>
                        </div>
                    )}
                    <ThemeToggle />
                </div>
            </div>
        </header>
    )
}