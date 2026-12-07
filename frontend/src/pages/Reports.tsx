import { useState, useEffect } from 'react'
import { BarChart3, Award } from 'lucide-react'
import { reportsApi } from '../services/api'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

interface IssuedRow {
  certificate_id: string
  employee_name:  string
  program_name:   string
  issue_date:     string
  trainer_name?:  string | null
}

export default function Reports() {
  const [data,     setData]     = useState<IssuedRow[]>([])
  const [loading,  setLoading]  = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')

  async function fetchData() {
    setLoading(true)
    try {
      const res = await reportsApi.issued({ from: dateFrom, to: dateTo })
      setData((res.data as { total: number; data: IssuedRow[] }).data || [])
    } catch { toast.error('Failed to load report') }
    finally { setLoading(false) }
  }

  // Load once on mount; later reloads are triggered by the filter button.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchData() }, [])

  function fmtDate(d?: string | null) {
    if (!d) return '—'
    try { return format(new Date(d), 'dd MMM yyyy') } catch { return d }
  }

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Reports"
        subtitle="Certificate issuance report"
        icon={BarChart3}
      />

      {/* Date filters */}
      <div className="card" style={{ padding: '18px 22px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="input-label">From Date</label>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="input" style={{ padding: '9px 12px' }} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="input-label">To Date</label>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="input" style={{ padding: '9px 12px' }} />
          </div>
          <button onClick={fetchData} className="btn btn-primary btn-sm">Apply Filter</button>
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="btn btn-ghost btn-sm">Clear</button>
          )}
        </div>
      </div>

      <div className="card-sm">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '14px 20px', borderBottom: '1px solid var(--ln)' }}>
          <Award size={15} color="var(--n)" />
          <span style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--n)' }}>{data.length} certificate{data.length !== 1 ? 's' : ''}</span>
        </div>

        {loading ? (
          <div style={{ padding: '60px 0', display: 'flex', justifyContent: 'center' }}>
            <LoadingSpinner text="Loading report..." />
          </div>
        ) : data.length === 0 ? (
          <p style={{ padding: 40, textAlign: 'center', color: 'var(--m)', fontSize: 13 }}>No certificates in this date range.</p>
        ) : (
          <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Employee Name</th>
                  <th>Program</th>
                  <th>Issue Date</th>
                  <th>Trainer</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r, i) => (
                  <tr key={i}>
                    <td><span style={{ fontFamily: 'monospace', fontSize: 12, fontWeight: 700, color: 'var(--n)' }}>{r.certificate_id}</span></td>
                    <td style={{ fontWeight: 600, color: 'var(--n)' }}>{r.employee_name}</td>
                    <td style={{ fontSize: 13.5 }}>{r.program_name}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--m)', whiteSpace: 'nowrap' }}>{fmtDate(r.issue_date)}</td>
                    <td style={{ fontSize: 12.5, color: 'var(--m)' }}>{r.trainer_name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
