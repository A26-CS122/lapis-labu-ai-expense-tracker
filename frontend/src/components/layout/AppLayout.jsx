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
                className={`flex min-h-screen flex-col transition-[padding] duration-300 ${collapsed ? 'xl:pl-20' : 'xl:pl-64'
                    }`}
            >
                <TopNav />
                <main
                    className={`w-full flex-1 px-4 pt-4 sm:px-5 lg:px-6 xl:px-6 xl:pt-5 ${hideBottomNav ? 'pb-6 xl:pb-8' : 'pb-24 md:pb-24 xl:pb-8'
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