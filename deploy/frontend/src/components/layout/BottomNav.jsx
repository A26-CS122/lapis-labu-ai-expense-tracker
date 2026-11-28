import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_ITEMS } from '../../config/navigation'

export default function BottomNav() {
    const { role } = useAuth()
    const items = NAV_ITEMS[role]

    return (
        <nav
            aria-label="Navigasi utama"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white shadow-[0_-4px_16px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-charcoal-card xl:hidden"
        >
            <ul
                className={`mx-auto grid max-w-md items-end px-2 pb-[env(safe-area-inset-bottom)] ${items.length === 5 ? 'grid-cols-5' : 'grid-cols-4'
                    }`}
            >
                {items.map((item) =>
                    item.primary ? (
                        <li key={item.to} className="flex justify-center">
                            <NavLink
                                to={item.to}
                                className="-translate-y-5 flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-pumpkin text-white shadow-lg ring-4 ring-cream dark:ring-charcoal"
                            >
                                <item.icon className="h-5 w-5" aria-hidden />
                                <span className="text-[9px] font-bold tracking-wide">
                                    PINDAI
                                </span>
                            </NavLink>
                        </li>
                    ) : (
                        <li key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) =>
                                    `flex flex-col items-center gap-1 pt-2 text-[11px] font-medium ${isActive
                                        ? 'text-pumpkin'
                                        : 'text-neutral-500 dark:text-neutral-400'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <item.icon className="h-5 w-5" aria-hidden />
                                        <span>{item.label}</span>
                                        <span
                                            className={`mb-1.5 h-0.5 w-6 rounded-full ${isActive ? 'bg-pumpkin' : 'bg-transparent'
                                                }`}
                                        />
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ),
                )}
            </ul>
        </nav>
    )
}