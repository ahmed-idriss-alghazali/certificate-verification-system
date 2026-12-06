import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.tsx'

export default function PrivateRoute() {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'var(--s)' }}>
      <div className="spinner spinner-lg" />
    </div>
  )
  return user ? <Outlet /> : <Navigate to="/admin" replace />
}
