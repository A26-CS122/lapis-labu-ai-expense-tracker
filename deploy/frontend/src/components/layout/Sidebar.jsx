import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ScanLine } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { NAV_ITEMS, ROLE_LABEL } from '../../config/navigation'
import { getInitials } from '../../lib/format'
import logo from '../../assets/logo.jpeg'

export default function Sidebar({ collapsed, onToggle }) {
    const { user, role } = useAuth()
    const items = NAV_ITEMS[role]
    const menuItems = items.filter((item) => !item.primary)
    const scanItem = items.find((item) => item.primary)

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-pumpkin/15 bg-linear-to-b from-white via-white to-[#fdf6ec] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] dark:border-white/10 dark:bg-charcoal-card dark:from-transparent dark:via-transparent dark:to-transparent xl:flex ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            <style>{`
                .sidebar-menu-link:hover {
                    background-color: color-mix(in srgb, var(--color-pumpkin, #f97316) 15%, transparent) !important;
                    color: var(--color-pumpkin, #f97316) !important;
                    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-pumpkin, #f97316) 28%, transparent);
                }
                .sidebar-menu-link:hover .sidebar-menu-icon {
                    color: var(--color-pumpkin, #f97316) !important;
                    transform: translateY(-1px) scale(1.08);
                }
                .sidebar-menu-link:hover .sidebar-menu-bar {
                    width: 0.25rem;
                    opacity: 1;
                }
                .sidebar-menu-link:hover .sidebar-menu-label {
                    transform: translateX(2px);
                }
            `}</style>

            <button
                type="button"
                onClick={onToggle}
                aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
                aria-expanded={!collapsed}
                className="group/btn absolute -right-3 top-1/2 z-40 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full border border-pumpkin/25 bg-white text-charcoal shadow-sm transition-all duration-200 hover:scale-110 hover:border-pumpkin hover:bg-pumpkin hover:text-white active:scale-95 dark:border-white/15 dark:bg-charcoal-card dark:text-cream dark:hover:bg-pumpkin"
            >
                {collapsed ? (
                    <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" />
                ) : (
                    <ChevronLeft className="h-4 w-4 transition-transform duration-200 group-hover/btn:-translate-x-0.5" />
                )}
            </button>

            <div className={`flex items-center gap-3 py-6 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white shadow-2xs ring-1 ring-pumpkin/20 transition-transform duration-300 hover:scale-105">
                    <img src={logo} alt="Logo Lapis Labu Samarinda" className="h-full w-full object-contain p-0.5" />
                </div>
                {!collapsed && (
                    <div className="min-w-0 leading-tight transition-opacity duration-200">
                        <p className="truncate font-bold text-charcoal dark:text-cream">Lapis Labu</p>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">Samarinda</p>
                    </div>
                )}
            </div>

            <div className={collapsed ? 'px-3 pb-4' : 'px-4 pb-4'}>
                <div
                    aria-hidden
                    className="h-px w-full rounded-full bg-linear-to-r from-pumpkin/20 via-pumpkin to-pumpkin/20 dark:from-pumpkin/30 dark:via-pumpkin/80 dark:to-pumpkin/30"
                />
            </div>

            {scanItem && (
                <div className={collapsed ? 'px-3 pb-4' : 'px-4 pb-4'}>
                    <NavLink
                        to={scanItem.to}
                        title={collapsed ? 'Pindai Nota' : undefined}
                        aria-label="Pindai Nota"
                        className={({ isActive }) =>
                            `group/scan flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-pumpkin to-[#e0740e] py-3 font-semibold text-white shadow-xs transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-95 ${isActive
                                ? 'scale-[1.02] shadow-md shadow-pumpkin/30 ring-2 ring-pumpkin/40'
                                : 'hover:-translate-y-0.5 hover:shadow-lg hover:shadow-pumpkin/25 hover:brightness-105'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <ScanLine
                                    className={`h-5 w-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${isActive
                                        ? 'scale-110'
                                        : 'group-hover/scan:scale-110 group-hover/scan:rotate-6'
                                        }`}
                                    aria-hidden
                                />
                                {!collapsed && (
                                    <span className="transition-transform duration-200 group-hover/scan:translate-x-0.5">
                                        Pindai Nota
                                    </span>
                                )}
                            </>
                        )}
                    </NavLink>
                </div>
            )}

            <nav aria-label="Navigasi utama" className={`flex-1 ${collapsed ? 'px-3' : 'px-4'}`}>
                <ul className="space-y-1.5">
                    {menuItems.map((item) => (
                        <li key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                title={collapsed ? item.label : undefined}
                                aria-label={item.label}
                                className={({ isActive }) =>
                                    `sidebar-menu-link group/item relative flex cursor-pointer items-center rounded-xl py-2.5 text-sm transition-all duration-200 ease-out active:scale-[0.98] ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'
                                    } ${isActive
                                        ? 'bg-pumpkin/15 font-semibold text-pumpkin shadow-2xs ring-1 ring-pumpkin/25 dark:bg-pumpkin/20'
                                        : 'font-medium text-neutral-600 dark:text-neutral-300'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {!collapsed && (
                                            <span
                                                aria-hidden
                                                className={`sidebar-menu-bar h-4 shrink-0 rounded-full bg-pumpkin transition-all duration-200 ease-out ${isActive ? 'w-1 opacity-100' : 'w-0 opacity-0'
                                                    }`}
                                            />
                                        )}
                                        <item.icon
                                            className={`sidebar-menu-icon h-5 w-5 shrink-0 transition-transform duration-200 ease-out ${isActive
                                                ? '-translate-y-0.5 scale-110 text-pumpkin'
                                                : ''
                                                }`}
                                            aria-hidden
                                        />
                                        {!collapsed && (
                                            <span
                                                className={`sidebar-menu-label truncate transition-transform duration-200 ${isActive ? 'translate-x-0.5' : ''
                                                    }`}
                                            >
                                                {item.label}
                                            </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className={`pt-3 pb-4 ${collapsed ? 'px-2' : 'px-4'}`}>
                <div className={collapsed ? 'px-1 pb-3' : 'pb-3'}>
                    <div
                        aria-hidden
                        className="h-px w-full rounded-full bg-linear-to-r from-pumpkin/20 via-pumpkin to-pumpkin/20 dark:from-pumpkin/30 dark:via-pumpkin/80 dark:to-pumpkin/30"
                    />
                </div>
                <div
                    title={collapsed ? `${user.name} · ${ROLE_LABEL[role]}` : undefined}
                    className={`flex items-center transition-all duration-300 ${collapsed
                        ? 'justify-center'
                        : 'gap-3 rounded-2xl bg-[#faf2e6]/80 p-2.5 ring-1 ring-black/5 hover:bg-[#faf2e6] dark:bg-white/5 dark:ring-white/10 dark:hover:bg-white/10'
                        }`}
                >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-sm font-bold text-pumpkin ring-1 ring-pumpkin/20 transition-transform duration-200 hover:scale-105">
                        {getInitials(user.name)}
                    </div>
                    {!collapsed && (
                        <div className="min-w-0 leading-tight">
                            <p className="truncate text-sm font-semibold text-charcoal dark:text-cream">{user.name}</p>
                            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{ROLE_LABEL[role]}</p>
                        </div>
                    )}
                </div>
            </div>
        </aside>
    )
}