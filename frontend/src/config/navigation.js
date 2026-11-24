import {
    House,
    PencilLine,
    ScanLine,
    ChartColumn,
    User,
    Users,
} from 'lucide-react'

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