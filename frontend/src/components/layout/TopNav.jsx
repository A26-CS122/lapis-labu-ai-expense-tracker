import { Bell } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_ITEMS, ROLE_LABEL } from '../../config/navigation'
import ThemeToggle from './ThemeToggle'

export default function TopNav() {
    const { role } = useAuth()
    const { pathname } = useLocation()

    const current = NAV_ITEMS[role].find((item) =>
        item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
    )
    const title = current ? current.label : 'Halaman'

    return (
        <header className="sticky top-0 z-20 border-b border-black/5 bg-cream/90 backdrop-blur dark:border-white/10 dark:bg-charcoal/90">
            <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 lg:px-8">
                <div>
                    <h1 className="text-2xl font-bold leading-tight">{title}</h1>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        Lapis Labu Samarinda / {ROLE_LABEL[role]}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {role === 'admin' && (
                        <button
                            type="button"
                            aria-label="Notifikasi"
                            className="relative grid h-10 w-10 place-items-center rounded-full bg-white text-charcoal shadow-sm ring-1 ring-black/5 transition hover:bg-cream dark:bg-charcoal-card dark:text-cream dark:ring-white/10 dark:hover:bg-charcoal"
                        >
                            <Bell className="h-5 w-5" />
                            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-pumpkin" />
                        </button>
                    )}
                    <ThemeToggle />
                </div>
            </div>
        </header>
    )
}