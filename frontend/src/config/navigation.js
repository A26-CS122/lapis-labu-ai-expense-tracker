import { House, PencilLine, ScanLine, ChartColumn, User, Users } from 'lucide-react'

export const NAV_ITEMS = {
    admin: [
        { to: '/', label: 'Beranda', icon: House, end: true },
        { to: '/manual', label: 'Manual', icon: PencilLine },
        { to: '/pindai', label: 'Pindai', icon: ScanLine, primary: true },
        { to: '/laporan', label: 'Laporan', icon: ChartColumn },
        { to: '/profil', label: 'Profil', icon: User },
    ],
    owner: [
        { to: '/', label: 'Beranda', icon: House, end: true },
        { to: '/laporan', label: 'Laporan', icon: ChartColumn },
        { to: '/pengguna', label: 'Pengguna', icon: Users },
        { to: '/profil', label: 'Profil', icon: User },
    ],
}

export const ROLE_LABEL = {
    admin: 'Admin',
    owner: 'Owner',
}

// Judul halaman di Top Nav
export function getPageTitle(pathname, role) {
    if (pathname === '/manual') return 'Input Manual'
    if (pathname === '/pindai') return 'Pindai Nota'
    if (pathname === '/notifikasi') return 'Notifikasi'
    if (pathname === '/profil/ubah') return 'Ubah Pengguna'
    if (pathname === '/laporan/ekspor-pdf') return 'Laporan'
    if (/^\/laporan\/[^/]+\/ubah$/.test(pathname)) return 'Ubah Pengeluaran'
    if (/^\/laporan\/[^/]+$/.test(pathname)) return 'Detail Pengeluaran'
    if (pathname === '/pengguna/tambah') return 'Tambah Pengguna'
    if (/^\/pengguna\/[^/]+\/ubah$/.test(pathname)) return 'Ubah Pengguna'

    const current = NAV_ITEMS[role].find((item) =>
        item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
    )
    return current ? current.label : 'Halaman'
}