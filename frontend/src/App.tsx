import { BrowserRouter, Routes, Route } from 'react-router-dom'
import RootLayout from './components/layout/RootLayout'
import Dashboard from './pages/Dashboard'
import Mitra from './pages/Mitra'
import Kategori from './pages/Kategori'
import Produk from './pages/Produk'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/mitra" element={<Mitra />} />
          <Route path="/kategori" element={<Kategori />} />
          <Route path="/produk" element={<Produk />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
