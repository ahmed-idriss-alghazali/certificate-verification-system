import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Award, CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp, Plus, Eye } from 'lucide-react'
import { reportsApi } from '../services/api'
import type { DashboardStats } from '../types'
import StatsCard from '../components/StatsCard'
import LoadingSpinner from '../components/LoadingSpinner'
import StatusBadge from '../components/StatusBadge'
import { format } from 'date-fns'

export default function Dashboard() {
  const [stats,   setStats]   = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    reportsApi.statistics().then(r => setStats(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}>
      <LoadingSpinner size="lg" text="Loading dashboard..." />
    </div>
  )
  if (!stats) return <p style={{ color: 'var(--m)' }}>Failed to load dashboard.</p>

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
        <StatsCard title="Total Certificates" value={stats.total_certificates} icon={Award}       iconBg="#F4F3EE" iconColor="var(--n)" accent />
        <StatsCard title="Valid"              value={stats.valid}              icon={CheckCircle} iconBg="rgba(22,163,74,.1)" iconColor="#16a34a" />
        <StatsCard title="Revoked"            value={stats.revoked}            icon={XCircle}     iconBg="rgba(220,38,38,.1)" iconColor="#dc2626" />
        <StatsCard title="Expired"            value={stats.expired}            icon={Clock}       iconBg="rgba(180,83,9,.1)"  iconColor="#b45309" />
        <StatsCard title="Suspended"          value={stats.suspended}          icon={AlertTriangle} iconBg="rgba(234,88,12,.1)" iconColor="#c2410c" />
        <StatsCard title="Issued This Month"  value={stats.issued_this_month}  icon={TrendingUp}  iconBg="rgba(17,21,39,.07)" iconColor="var(--n)" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Monthly trend */}
        <div className="card">
          <div className="section-title sf">Monthly Issuance Trend</div>
          {stats.monthly_trend.length === 0
            ? <p style={{ color: 'var(--m)', fontSize: 13 }}>No data yet.</p>
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {stats.monthly_trend.map(({ month, count }) => {
                  const max = Math.max(...stats.monthly_trend.map(m => parseInt(m.count as string)))
                  const pct = max > 0 ? (parseInt(count as string) / max) * 100 : 0
                  return (
                    <div key={month} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12, color: 'var(--m)', width: 58, flexShrink: 0 }}>{month}</span>
                      <div className="progress-bar" style={{ flex: 1 }}>
                        <div className="progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--n)', width: 20, textAlign: 'right' }}>{count}</span>
                    </div>
                  )
                })}
              </div>
            )
          }
        </div>

        {/* Top programs */}
        <div className="card">
          <div className="section-title sf">Top Training Programs</div>
          {stats.top_programs.length === 0
            ? <p style={{ color: 'var(--m)', fontSize: 13 }}>No data yet.</p>
            : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {stats.top_programs.map(({ program_name, cert_count }, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 7, background: i === 0 ? 'var(--g)' : 'var(--s)',
                                  border: '1px solid var(--ln)', display: 'flex', alignItems: 'center',
                                  justifyContent: 'center', fontSize: 12, fontWeight: 700,
                                  color: i === 0 ? 'var(--n)' : 'var(--m)', flexShrink: 0 }}>
                      {i + 1}
                    </div>
                    <span style={{ flex: 1, fontSize: 13.5, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {program_name}
                    </span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--n)', flexShrink: 0 }}>{cert_count}</span>
                  </div>
                ))}
              </div>
            )
          }
        </div>
      </div>

      {/* Recent verifications */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderBottom: '1px solid var(--ln)' }}>
          <div className="sf" style={{ fontSize: 16, color: 'var(--n)' }}>System Overview</div>
          <Link to="/reports" style={{ fontSize: 12, color: 'var(--m)', fontWeight: 700 }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--n)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--m)')}>
            View Reports →
          </Link>
        </div>
        <p style={{ padding: '24px', color: 'var(--m)', fontSize: 13 }}>
          Certificate data is loaded from the configured data source.
          Use the Refresh button on the Certificates page to fetch the latest records.
        </p>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 14 }}>
        {[
          { to: '/certificates', icon: Plus,       label: 'Issue Certificate', sub: 'Add a new training certificate' },
          { to: '/certificates', icon: Eye,        label: 'View All Certs',   sub: 'Browse all certificates'        },
          { to: '/reports',      icon: TrendingUp, label: 'Reports',          sub: 'Filter by date range'             },
        ].map(({ to, icon: Icon, label, sub }) => (
          <Link key={label} to={to}
            className="card"
            style={{ display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', cursor: 'pointer' }}
            onMouseEnter={e => {(e.currentTarget as HTMLElement).style.borderColor = 'var(--n)'}}
            onMouseLeave={e => {(e.currentTarget as HTMLElement).style.borderColor = 'var(--ln)'}}
          >
            <div style={{ width: 40, height: 40, background: 'var(--n)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={18} color="var(--g)" />
            </div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--n)', fontSize: 14 }}>{label}</div>
              <div style={{ fontSize: 12, color: 'var(--m)', marginTop: 2 }}>{sub}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
