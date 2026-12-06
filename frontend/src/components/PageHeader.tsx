import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface Breadcrumb { label: string; to?: string }

interface PageHeaderProps {
  title:        string
  subtitle?:    string
  icon?:        LucideIcon
  iconColor?:   string
  breadcrumbs?: Breadcrumb[]
  actions?:     React.ReactNode
}

export default function PageHeader({ title, subtitle, icon: Icon, iconColor = 'var(--n)', breadcrumbs, actions }: PageHeaderProps) {
  return (
    <div className="page-header">
      <div className="page-header-left">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="breadcrumb">
            {breadcrumbs.map((b, i) => (
              <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {i > 0 && <ChevronRight size={12} />}
                {b.to ? <Link to={b.to}>{b.label}</Link> : <span style={{ color: 'var(--n)' }}>{b.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {Icon && (
            <div style={{ width: 38, height: 38, background: 'var(--s)', border: '1.5px solid var(--ln)', borderRadius: 10,
                         display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={19} color={iconColor} />
            </div>
          )}
          <div>
            <h1 className="page-title">{title}</h1>
            {subtitle && <p className="page-sub">{subtitle}</p>}
          </div>
        </div>
      </div>
      {actions && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          {actions}
        </div>
      )}
    </div>
  )
}
