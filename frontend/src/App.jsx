import { Routes, Route } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import PlaceholderPage from './pages/PlaceholderPage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<PlaceholderPage title="Beranda" />} />
        <Route path="manual" element={<PlaceholderPage title="Input Manual" />} />
        <Route path="pindai" element={<PlaceholderPage title="Pindai Nota" />} />
        <Route path="laporan" element={<PlaceholderPage title="Laporan" />} />
        <Route path="pengguna" element={<PlaceholderPage title="Pengguna" />} />
        <Route path="profil" element={<PlaceholderPage title="Profil" />} />
        <Route path="*" element={<PlaceholderPage title="Halaman tidak ditemukan" />} />
      </Route>
    </Routes>
  )
}