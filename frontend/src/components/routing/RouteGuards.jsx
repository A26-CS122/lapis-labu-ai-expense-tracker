import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Harus login untuk membuka halaman di dalamnya
export function ProtectedRoute() {
    const { isAuthenticated } = useAuth()
    const location = useLocation()
    if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
    return <Outlet />
}

// Halaman khusus tamu (login): kalau sudah login, lempar ke beranda
export function PublicOnlyRoute() {
    const { isAuthenticated } = useAuth()
    if (isAuthenticated) return <Navigate to="/" replace />
    return <Outlet />
}

// Batasi halaman berdasarkan peran
export function RoleRoute({ allow }) {
    const { role } = useAuth()
    if (!allow.includes(role)) return <Navigate to="/" replace />
    return <Outlet />
}