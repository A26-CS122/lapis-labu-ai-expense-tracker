import { useState } from 'react'
import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import SplashScreen from './components/layout/SplashScreen'
import { ProtectedRoute, PublicOnlyRoute, RoleRoute } from './components/routing/RouteGuards'
import PlaceholderPage from './pages/PlaceholderPage'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ReportsPage from './pages/ReportsPage'
import ExportPdfPage from './pages/ExportPdfPage'
import ExpenseDetailPage from './pages/ExpenseDetailPage'
import EditExpensePage from './pages/EditExpensePage'
import ManualInputPage from './pages/ManualInputPage'
import ScanNotaPage from './pages/ScanNotaPage'
import NotificationsPage from './pages/NotificationsPage'
import ProfilePage from './pages/ProfilePage'
import UsersPage from './pages/UsersPage'
import UserFormPage from './pages/UserFormPage'
import OwnerProfileEditPage from './pages/OwnerProfileEditPage'

export default function App() {
  const [showSplash, setShowSplash] = useState(true)

  return (
    <>
      {showSplash && (
        <SplashScreen
          duration={3000}
          onFinish={() => setShowSplash(false)}
        />
      )}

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
    </>
  )
}