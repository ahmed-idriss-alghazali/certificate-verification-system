import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title:      string
  value:      number | string
  icon:       LucideIcon
  iconBg?:    string
  iconColor?: string
  subtitle?:  string
  accent?:    boolean
}

export default function StatsCard({ title, value, icon: Icon, iconBg = 'var(--s)', iconColor = 'var(--n)', subtitle, accent }: StatsCardProps) {
  return (
    <div className="stat-card" style={accent ? { borderTop: '3px solid var(--g)' } : {}}>
      <div>
        <div className="stat-card-label">{title}</div>
        <div className="stat-card-value">{typeof value === 'number' ? value.toLocaleString() : value}</div>
        {subtitle && <div style={{ fontSize: 12, color: 'var(--m)', marginTop: 4 }}>{subtitle}</div>}
      </div>
      <div className="stat-card-icon" style={{ background: iconBg }}>
        <Icon size={22} color={iconColor} />
      </div>
    </div>
  )
}
