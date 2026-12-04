import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopNav from './TopNav'
import BottomNav from './BottomNav'
import { ToastViewport } from '../../context/ToastContext'

const STORAGE_KEY = 'sidebar_collapsed'

export default function AppLayout() {
    const { pathname } = useLocation()
    const hideBottomNav = pathname.startsWith('/notifikasi')
    const [collapsed, setCollapsed] = useState(
        () => localStorage.getItem(STORAGE_KEY) === 'true',
    )

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, String(collapsed))
    }, [collapsed])

    return (
        <div className="min-h-screen bg-cream text-charcoal transition-colors dark:bg-charcoal dark:text-cream">
            <Sidebar
                collapsed={collapsed}
                onToggle={() => setCollapsed((current) => !current)}
            />

            <div
                className={`transition-[padding] duration-300 ${collapsed ? 'xl:pl-20' : 'xl:pl-64'
                    }`}
            >
                <TopNav />
                <main
                    className={`w-full max-w-350 px-4 pt-4 xl:px-8 xl:pb-10 ${hideBottomNav ? 'pb-6' : 'pb-28'
                        }`}
                >
                    <ToastViewport />
                    <Outlet />
                </main>
            </div>

            {!hideBottomNav && <BottomNav />}
        </div>
    )
}