import { NavLink, useLocation } from 'react-router-dom'
import { LayoutDashboard, Award, BarChart3, ExternalLink } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.tsx'
import { BRANDING } from '../config/branding'

const NAV = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard'    },
  { to: '/certificates', icon: Award,           label: 'Certificates' },
  { to: '/reports',      icon: BarChart3,       label: 'Reports'      },
]

export default function Sidebar() {
  const { user } = useAuth()
  const location = useLocation()

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div>
          <div className="sidebar-logo-text">
            {BRANDING.shortName}<span> {BRANDING.productName.toUpperCase()}</span>
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.35)', letterSpacing: '.12em', marginTop: 1 }}>
            Certificate System
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section">Main Menu</div>

        {NAV.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to || location.pathname.startsWith(to + '/')
          return (
            <NavLink key={to} to={to} className={`nav-link ${active ? 'active' : ''}`}>
              <Icon size={17} />
              {label}
            </NavLink>
          )
        })}

        <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,.1)' }}>
          <div className="sidebar-section">Public</div>
          <a href="/verify" target="_blank" rel="noopener noreferrer" className="nav-link">
            <ExternalLink size={17} /> Verify Portal
          </a>
        </div>
      </nav>

      {/* User info */}
      <div className="sidebar-user">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="sidebar-user-avatar">
            {user?.full_name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.full_name}
            </div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', textTransform: 'capitalize' }}>
              {user?.role?.replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
