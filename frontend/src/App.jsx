import { lazy, Suspense, useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import SplashScreen from './components/layout/SplashScreen'
import { ProtectedRoute, PublicOnlyRoute, RoleRoute } from './components/routing/RouteGuards'
import { PageLoading } from './components/ui/Feedback'

const PlaceholderPage = lazy(() => import('./pages/PlaceholderPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const ReportsPage = lazy(() => import('./pages/ReportsPage'))
const ExportPdfPage = lazy(() => import('./pages/ExportPdfPage'))
const ExpenseDetailPage = lazy(() => import('./pages/ExpenseDetailPage'))
const EditExpensePage = lazy(() => import('./pages/EditExpensePage'))
const ManualInputPage = lazy(() => import('./pages/ManualInputPage'))
const ScanNotaPage = lazy(() => import('./pages/ScanNotaPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const UsersPage = lazy(() => import('./pages/UsersPage'))
const UserFormPage = lazy(() => import('./pages/UserFormPage'))
const OwnerProfileEditPage = lazy(() => import('./pages/OwnerProfileEditPage'))

const SPLASH_STORAGE_KEY = 'lapis_labu_splash_seen'

function hasSeenSplash() {
  try {
    return window.sessionStorage.getItem(SPLASH_STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function markSplashSeen() {
  try {
    window.sessionStorage.setItem(SPLASH_STORAGE_KEY, '1')
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(() => !hasSeenSplash())

  function handleSplashFinish() {
    markSplashSeen()
    setShowSplash(false)
  }

  return (
    <>
      {showSplash && (
        <SplashScreen
          duration={3000}
          onFinish={handleSplashFinish}
        />
      )}

      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              {/* Dipakai Admin dan Owner (isi menyesuaikan peran) */}
              <Route index element={<DashboardPage />} />
              <Route path="laporan" element={<ReportsPage />} />
              <Route path="laporan/ekspor-pdf" element={<ExportPdfPage title="Laporan" />} />
              <Route path="laporan/:id" element={<ExpenseDetailPage />} />
              <Route path="profil" element={<ProfilePage />} />

              {/* Khusus Admin */}
              <Route element={<RoleRoute allow={['admin']} />}>
                <Route path="manual" element={<ManualInputPage />} />
                <Route path="pindai" element={<ScanNotaPage />} />
                <Route path="notifikasi" element={<NotificationsPage />} />
                <Route path="laporan/:id/ubah" element={<EditExpensePage />} />
              </Route>

              {/* Khusus Owner */}
              <Route element={<RoleRoute allow={['owner']} />}>
                <Route path="profil/ubah" element={<OwnerProfileEditPage />} />
                <Route path="pengguna" element={<UsersPage />} />
                <Route path="pengguna/tambah" element={<UserFormPage />} />
                <Route path="pengguna/:id/ubah" element={<UserFormPage />} />
              </Route>

              <Route path="*" element={<PlaceholderPage title="Halaman tidak ditemukan" />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}