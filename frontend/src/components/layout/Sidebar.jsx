import { NavLink } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ScanLine } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { NAV_ITEMS, ROLE_LABEL } from '../../config/navigation'
import logo from '../../assets/logo.jpeg'

export default function Sidebar({ collapsed, onToggle }) {
    const { user, role } = useAuth()
    const items = NAV_ITEMS[role]
    const menuItems = items.filter((item) => !item.primary)
    const scanItem = items.find((item) => item.primary)

    const initials = user.name
        .split(' ')
        .map((word) => word[0])
        .slice(0, 2)
        .join('')

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-black/5 bg-white transition-all duration-300 dark:border-white/10 dark:bg-charcoal-card xl:flex ${collapsed ? 'w-20' : 'w-64'
                }`}
        >
            {/* Tombol buka/tutup sidebar, di tengah tepi kanan */}
            <button
                type="button"
                onClick={onToggle}
                aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
                aria-expanded={!collapsed}
                className="absolute -right-3 top-1/2 z-40 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full border border-black/10 bg-white text-charcoal shadow-md transition hover:bg-pumpkin hover:text-white dark:border-white/10 dark:bg-charcoal-card dark:text-cream dark:hover:bg-pumpkin"
            >
                {collapsed ? (
                    <ChevronRight className="h-4 w-4" />
                ) : (
                    <ChevronLeft className="h-4 w-4" />
                )}
            </button>

            {/* Logo */}
            <div
                className={`flex items-center gap-3 py-6 ${collapsed ? 'justify-center px-2' : 'px-5'
                    }`}
            >
                <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-black/5">
                    <img
                        src={logo}
                        alt="Logo Fanny's Lapis Labu"
                        className="h-full w-full object-contain p-0.5"
                    />
                </div>
                {!collapsed && (
                    <div className="leading-tight">
                        <p className="font-bold">Lapis Labu</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Samarinda
                        </p>
                    </div>
                )}
            </div>

            {/* Tombol Pindai Nota (khusus Admin) */}
            {scanItem && (
                <div className={collapsed ? 'px-3 pb-4' : 'px-4 pb-4'}>
                    <NavLink
                        to={scanItem.to}
                        title={collapsed ? 'Pindai Nota' : undefined}
                        aria-label="Pindai Nota"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-pumpkin py-3 font-semibold text-white shadow transition hover:brightness-95"
                    >
                        <ScanLine className="h-5 w-5 shrink-0" aria-hidden />
                        {!collapsed && 'Pindai Nota'}
                    </NavLink>
                </div>
            )}

            {/* Menu */}
            <nav
                aria-label="Navigasi utama"
                className={`flex-1 ${collapsed ? 'px-3' : 'px-4'}`}
            >
                <ul className="space-y-1">
                    {menuItems.map((item) => (
                        <li key={item.to}>
                            <NavLink
                                to={item.to}
                                end={item.end}
                                title={collapsed ? item.label : undefined}
                                aria-label={item.label}
                                className={({ isActive }) =>
                                    `flex items-center rounded-xl py-3 text-sm font-medium transition ${collapsed ? 'justify-center px-0' : 'gap-3 px-4'
                                    } ${isActive
                                        ? 'bg-pumpkin/10 text-pumpkin'
                                        : 'text-neutral-600 hover:bg-cream dark:text-neutral-300 dark:hover:bg-charcoal'
                                    }`
                                }
                            >
                                <item.icon className="h-5 w-5 shrink-0" aria-hidden />
                                {!collapsed && item.label}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {/* Info pengguna */}
            <div
                className={`border-t border-black/5 py-4 dark:border-white/10 ${collapsed ? 'px-2' : 'px-6'
                    }`}
            >
                {collapsed ? (
                    <div
                        title={`${user.name} · ${ROLE_LABEL[role]}`}
                        className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-pumpkin/15 text-sm font-bold text-pumpkin"
                    >
                        {initials}
                    </div>
                ) : (
                    <>
                        <p className="text-sm font-semibold">{user.name}</p>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            {ROLE_LABEL[role]}
                        </p>
                    </>
                )}
            </div>
        </aside>
    )
}