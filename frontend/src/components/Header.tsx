import { useLocation } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.tsx'
import { BRANDING } from '../config/branding'

const TITLES: Record<string, string> = {
  '/dashboard':   'Dashboard',
  '/certificates':'Certificates',
  '/import':      'Import from Excel',
  '/programs':    'Training Programs',
  '/trainees':    'Trainees',
  '/reports':     'Reports',
}

export default function Header() {
  const { logout, user } = useAuth()
  const location = useLocation()

  const title = Object.entries(TITLES).find(([p]) =>
    location.pathname === p || location.pathname.startsWith(p + '/')
  )?.[1] ?? `${BRANDING.organization} — ${BRANDING.productName}`

  return (
    <header className="admin-header">
      <div>
        <div className="admin-header-title">{title}</div>
        <div className="admin-header-sub">
          {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--n)' }}>{user?.full_name}</div>
          <div style={{ fontSize: 11, color: 'var(--m)', textTransform: 'capitalize' }}>{user?.role?.replace('_', ' ')}</div>
        </div>
        <button
          onClick={logout}
          className="btn btn-outline btn-sm"
          style={{ gap: 6 }}
          aria-label="Logout"
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  )
}
