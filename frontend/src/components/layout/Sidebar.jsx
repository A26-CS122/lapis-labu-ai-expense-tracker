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
            className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-pumpkin/15 bg-linear-to-b from-white via-white to-[#fdf6ec] transition-all duration-300 dark:border-white/10 dark:bg-charcoal-card dark:from-transparent dark:via-transparent dark:to-transparent xl:flex ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            <button
                type="button"
                onClick={onToggle}
                aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
                aria-expanded={!collapsed}
                className="absolute -right-3 top-1/2 z-40 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-pumpkin/20 bg-white text-charcoal shadow-sm transition hover:border-pumpkin hover:bg-pumpkin hover:text-white dark:border-white/10 dark:bg-charcoal-card dark:text-cream dark:hover:bg-pumpkin"
            >
                {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </button>

            <div className={`flex items-center gap-3 py-6 ${collapsed ? 'justify-center px-2' : 'px-5'}`}>
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white ring-1 ring-pumpkin/20 shadow-2xs">
                    <img src={logo} alt="Logo Fanny's Lapis Labu" className="h-full w-full object-contain p-0.5" />
                </div>
                {!collapsed && (
                    <div className="min-w-0 leading-tight">
                        <p className="truncate font-bold text-charcoal dark:text-cream">Lapis Labu</p>
                        <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">Samarinda</p>
                    </div>
                )}
            </div>

            {scanItem && (
                <div className={collapsed ? 'px-3 pb-4' : 'px-4 pb-4'}>
                    <NavLink
                        to={scanItem.to}
                        title={collapsed ? 'Pindai Nota' : undefined}
                        aria-label="Pindai Nota"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-pumpkin to-[#e0740e] py-3 font-semibold text-white shadow-xs transition hover:brightness-95"
                    >
                        <ScanLine className="h-5 w-5 shrink-0" aria-hidden />
                        {!collapsed && 'Pindai Nota'}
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
                                    `relative flex items-center rounded-xl py-2.5 text-sm transition ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'
                                    } ${isActive
                                        ? 'bg-pumpkin/12 font-semibold text-pumpkin ring-1 ring-pumpkin/20 dark:bg-pumpkin/15'
                                        : 'font-medium text-neutral-600 hover:bg-[#faf2e6] hover:text-charcoal dark:text-neutral-300 dark:hover:bg-charcoal dark:hover:text-cream'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        {isActive && !collapsed && (
                                            <span
                                                aria-hidden
                                                className="h-4 w-1 shrink-0 rounded-full bg-pumpkin"
                                            />
                                        )}
                                        <item.icon className="h-5 w-5 shrink-0" aria-hidden />
                                        {!collapsed && <span className="truncate">{item.label}</span>}
                                    </>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className={`border-t border-black/5 py-4 dark:border-white/10 ${collapsed ? 'px-2' : 'px-4'}`}>
                <div
                    title={collapsed ? `${user.name} · ${ROLE_LABEL[role]}` : undefined}
                    className={`flex items-center transition ${collapsed
                        ? 'justify-center'
                        : 'gap-3 rounded-2xl bg-[#faf2e6]/80 p-2.5 ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10'
                        }`}
                >
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-pumpkin/15 text-sm font-bold text-pumpkin ring-1 ring-pumpkin/20">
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