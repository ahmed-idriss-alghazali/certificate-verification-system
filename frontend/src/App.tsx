import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './hooks/useAuth.tsx'
import PrivateRoute from './components/PrivateRoute'
import Layout from './components/Layout'
import Login             from './pages/Login'
import Dashboard         from './pages/Dashboard'
import Certificates      from './pages/Certificates'
import Reports           from './pages/Reports'
import VerifyHome        from './pages/VerifyHome'
import VerifyCertificate from './pages/VerifyCertificate'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: 'var(--n)', color: '#fff', fontFamily: "'Century Gothic','URW Gothic','Futura',sans-serif", fontSize: 13 },
            success: { iconTheme: { primary: 'var(--g)', secondary: 'var(--n)' } },
          }}
        />
        <Routes>
          {/* Public routes */}
          <Route path="/admin"                   element={<Login />} />
          <Route path="/verify"                  element={<VerifyHome />} />
          <Route path="/certificate/:certNumber" element={<VerifyCertificate />} />

          {/* Protected admin routes */}
          <Route element={<PrivateRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard"    element={<Dashboard />} />
              <Route path="/certificates" element={<Certificates />} />
              <Route path="/reports"      element={<Reports />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="/"  element={<Navigate to="/verify" replace />} />
          <Route path="*"  element={<Navigate to="/verify" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
