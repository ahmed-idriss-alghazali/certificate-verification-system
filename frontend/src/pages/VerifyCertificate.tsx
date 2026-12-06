import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  Shield, CheckCircle, Search, ArrowLeft, Calendar, User,
  BookOpen, UserCheck, Hash, XCircle, Award,
} from 'lucide-react'
import { verifyApi } from '../services/api'
import type { VerificationResult } from '../types'
import LoadingSpinner from '../components/LoadingSpinner'
import { format } from 'date-fns'
import { BRANDING, PORTAL_HOST } from '../config/branding'

function Field({ icon: Icon, label, value, valueStyle }: { icon: React.ElementType; label: string; value?: string | null; valueStyle?: React.CSSProperties }) {
  return (
    <div className="verify-row">
      <div className="verify-icon"><Icon size={15} /></div>
      <div>
        <div className="verify-field-label">{label}</div>
        <div className="verify-field-value" style={valueStyle}>{value ?? '—'}</div>
      </div>
    </div>
  )
}

function getCertificateTypeColors(type: string | null | undefined): React.CSSProperties {
  if (!type) return {}
  const t = type.toLowerCase()
  if (t.includes('completion')) {
    return {
      color: '#15803d',
      backgroundColor: '#dcfce7',
      border: '1px solid #bbf7d0',
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '12.5px',
      fontWeight: 700,
      marginTop: '4px'
    }
  }
  if (t.includes('participation')) {
    return {
      color: '#b45309',
      backgroundColor: '#fef3c7',
      border: '1px solid #fde68a',
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '12.5px',
      fontWeight: 700,
      marginTop: '4px'
    }
  }
  if (t.includes('excellence') || t.includes('appreciation')) {
    return {
      color: '#b91c1c',
      backgroundColor: '#fee2e2',
      border: '1px solid #fecaca',
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '6px',
      fontSize: '12.5px',
      fontWeight: 700,
      marginTop: '4px'
    }
  }
  return {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '6px',
    fontSize: '12.5px',
    fontWeight: 700,
    marginTop: '4px',
    color: 'var(--n)',
    backgroundColor: 'var(--s)',
    border: '1px solid var(--ln)'
  }
}

function fmtDate(d?: string | null) {
  if (!d) return null
  try { return format(new Date(d), 'dd MMMM yyyy') } catch { return d }
}

export default function VerifyCertificate() {
  const { certNumber } = useParams<{ certNumber: string }>()
  const navigate = useNavigate()
  const [result,  setResult]  = useState<VerificationResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [search,  setSearch]  = useState(certNumber ?? '')

  useEffect(() => {
    if (!certNumber) return
    setLoading(true)
    verifyApi.verify(certNumber)
      .then(r => setResult(r.data))
      .catch(() => setResult({ found: false, status: 'NOT_FOUND', verified_at: new Date().toISOString(), message: 'Not found' }))
      .finally(() => setLoading(false))
  }, [certNumber])

  const isValid   = result?.found && result.status === 'VALID'
  const notFound  = result && !result.found

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--s)' }}>
      {/* Nav */}
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <div className="pub-logo">
            {BRANDING.shortName}<span> {BRANDING.productName.toUpperCase()}</span>
          </div>
          <Link to="/verify" style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, color: 'rgba(255,255,255,.6)', fontWeight: 700, transition: 'color .2s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--g)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,.6)')}>
            <ArrowLeft size={13} /> Back to Search
          </Link>
        </div>
      </nav>

      <div style={{ flex: 1, paddingTop: 100, paddingBottom: 48, paddingLeft: 20, paddingRight: 20 }}>
        {/* Search bar */}
        <form
          onSubmit={e => { e.preventDefault(); navigate(`/certificate/${search.trim().toUpperCase()}`) }}
          style={{ display: 'flex', gap: 8, maxWidth: 560, margin: '0 auto 32px', flexWrap: 'wrap' }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--m)', pointerEvents: 'none' }} />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value.toUpperCase())}
              placeholder="Enter certificate ID..." className="input"
              style={{ paddingLeft: 38, fontFamily: 'monospace', letterSpacing: '.05em' }}
            />
          </div>
          <button type="submit" className="btn btn-primary">Verify</button>
        </form>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}>
            <LoadingSpinner size="lg" text="Checking certificate..." />
          </div>
        ) : result ? (
          <div className="verify-card animate-up">

            {/* Status banner */}
            <div className={`verify-banner ${isValid ? 'verify-banner-valid' : 'verify-banner-not_found'}`}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px', boxShadow: '0 4px 20px rgba(0,0,0,.1)' }}>
                {isValid
                  ? <CheckCircle size={36} color="#16a34a" />
                  : <XCircle    size={36} color="#dc2626" />
                }
              </div>
              <div className="verify-status-text" style={{ color: isValid ? '#16a34a' : '#dc2626' }}>
                {isValid ? 'Valid Certificate' : 'Certificate Not Found'}
              </div>
              <p style={{ fontSize: 14, color: 'var(--m)', marginTop: 8 }}>
                {isValid
                  ? `This certificate is authentic and found in ${BRANDING.organization} records.`
                  : 'No certificate was found with this ID in our records.'}
              </p>
              {result.certificate_id && (
                <div style={{ marginTop: 12, display: 'inline-block', background: 'rgba(17,21,39,.07)', borderRadius: 8, padding: '6px 14px', fontFamily: 'monospace', fontSize: 13, color: 'var(--n)', fontWeight: 700 }}>
                  {result.certificate_id}
                </div>
              )}
            </div>

            {/* Details — shown only when VALID */}
            {isValid && (
              <div className="verify-body">
                <Field icon={Hash}      label="Certificate ID"    value={result.certificate_id} />
                <Field icon={User}      label="Employee Name"     value={result.employee_name} />
                <Field icon={BookOpen}  label="Training Program"  value={result.program_name} />
                <Field icon={Calendar}  label="Issue Date"        value={fmtDate(result.issue_date)} />
                {result.certificate_type && (
                  <Field icon={Award}   label="Certificate Type"  value={result.certificate_type} valueStyle={getCertificateTypeColors(result.certificate_type)} />
                )}
                {result.trainer_name && (
                  <Field icon={UserCheck} label="Trainer / Officer" value={result.trainer_name} />
                )}
                <Field icon={Shield}    label="Issued By"         value={BRANDING.authority} />
              </div>
            )}

            {/* Footer */}
            <div style={{ padding: '14px 24px', borderTop: '1px solid var(--ln)', background: 'var(--s)', textAlign: 'center', fontSize: 12, color: 'var(--m)' }}>
              Verified on {(() => { try { return format(new Date(result.verified_at), "dd MMMM yyyy 'at' HH:mm") } catch { return result.verified_at } })()} UTC
            </div>
          </div>
        ) : null}

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--m)', marginTop: 20 }}>
          Only verify at the official portal: <strong>{PORTAL_HOST}</strong>
        </p>
      </div>
    </div>
  )
}
