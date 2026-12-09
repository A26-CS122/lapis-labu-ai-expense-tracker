import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV_ITEMS } from '../../config/navigation'

export default function BottomNav() {
    const { role } = useAuth()
    const items = NAV_ITEMS[role]

    return (
        <nav
            aria-label="Navigasi utama"
            className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 shadow-[0_-6px_20px_rgba(0,0,0,0.06)] backdrop-blur dark:border-white/10 dark:bg-charcoal-card/95 xl:hidden"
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
                                className={({ isActive }) =>
                                    `group relative flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-pumpkin text-white shadow-lg ring-4 ring-cream transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 dark:ring-charcoal ${isActive
                                        ? '-translate-y-7 scale-110 shadow-xl shadow-pumpkin/40 ring-pumpkin/30 dark:ring-pumpkin/40'
                                        : '-translate-y-5 hover:-translate-y-6 hover:scale-105 hover:shadow-xl'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span
                                                aria-hidden
                                                className="absolute inset-0 -z-10 animate-ping rounded-full bg-pumpkin/25 [animation-duration:1.8s]"
                                            />
                                        )}
                                        <item.icon
                                            className={`h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive ? 'scale-115 rotate-3' : 'group-hover:scale-110'
                                                }`}
                                            aria-hidden
                                        />
                                        <span className="text-[9px] font-extrabold tracking-wider">
                                            PINDAI
                                        </span>
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ) : (
                        <li key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                className={({ isActive }) =>
                                    `group relative flex flex-col items-center gap-1 pt-2 text-[11px] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 ${isActive
                                        ? 'font-bold text-pumpkin'
                                        : 'font-medium text-neutral-500 hover:text-charcoal dark:text-neutral-400 dark:hover:text-cream'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span
                                            className={`grid h-7 w-11 place-items-center rounded-2xl transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive
                                                    ? '-translate-y-0.5 bg-pumpkin/15 shadow-2xs dark:bg-pumpkin/25'
                                                    : 'bg-transparent group-hover:bg-black/5 dark:group-hover:bg-white/5'
                                                }`}
                                        >
                                            <item.icon
                                                className={`h-5 w-5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive
                                                        ? 'scale-115 text-pumpkin'
                                                        : 'scale-100 group-hover:scale-105'
                                                    }`}
                                                aria-hidden
                                            />
                                        </span>

                                        <span
                                            className={`transition-all duration-300 ease-out ${isActive
                                                    ? 'scale-105 opacity-100'
                                                    : 'scale-100 opacity-80 group-hover:opacity-100'
                                                }`}
                                        >
                                            {item.label}
                                        </span>

                                        <span
                                            aria-hidden
                                            className={`mb-1 h-1 rounded-full bg-pumpkin transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive ? 'w-5 opacity-100' : 'w-1 opacity-0'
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