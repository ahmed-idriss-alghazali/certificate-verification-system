import { useState, FormEvent } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Search, Shield, CheckCircle, QrCode } from 'lucide-react'
import { BRANDING } from '../config/branding'

export default function VerifyHome() {
  const [certNumber, setCertNumber] = useState('')
  const navigate = useNavigate()

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const num = certNumber.trim().toUpperCase()
    if (!num) return
    navigate(`/certificate/${num}`)
  }

  return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column' }}>
      {/* Nav */}
      <nav className="pub-nav">
        <div className="pub-nav-inner">
          <div className="pub-logo">
            {BRANDING.shortName}<span> {BRANDING.productName.toUpperCase()}</span>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <div className="pub-hero">
        {/* Label */}
        <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(249,186,28,.12)', border:'1px solid rgba(249,186,28,.25)', borderRadius:999, padding:'6px 18px', marginBottom:28 }}>
          <Shield size={13} color="var(--g)" />
          <span style={{ fontSize:11.5, fontWeight:700, color:'var(--g)', letterSpacing:'.15em', textTransform:'uppercase' }}>
            Official {BRANDING.authority}
          </span>
        </div>

        {/* Title */}
        <h1 className="sf" style={{ fontSize:'clamp(36px, 6vw, 68px)', color:'#fff', lineHeight:1.05, marginBottom:6 }}>
          Certificate<br />
          <span style={{ color:'var(--g)' }}>Verification</span> Portal
        </h1>
        <div style={{ width:56, height:3, background:'var(--g)', borderRadius:2, margin:'14px auto 20px' }} />
        <p className="ld" style={{ color:'rgba(255,255,255,.65)', maxWidth:480, margin:'0 auto 40px' }}>
          Instantly verify the authenticity of any {BRANDING.authority} certificate. Enter the certificate number or scan the QR code.
        </p>

        {/* Search form */}
        <form onSubmit={handleSubmit} style={{ display:'flex', gap:10, maxWidth:540, width:'100%', flexWrap:'wrap' }}>
          <div style={{ position:'relative', flex:1, minWidth:260 }}>
            <Search size={16} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--m)', pointerEvents:'none' }} />
            <input
              id="cert-number-input"
              type="text"
              value={certNumber}
              onChange={e => setCertNumber(e.target.value.toUpperCase())}
              placeholder="CERT-2026-0001"
              style={{
                width:'100%', padding:'14px 16px 14px 42px', borderRadius:10,
                border:'1.5px solid rgba(255,255,255,.15)', background:'rgba(255,255,255,.08)',
                backdropFilter:'blur(12px)', color:'#fff', fontFamily:'monospace', fontSize:15,
                outline:'none', transition:'border .2s',
              }}
              onFocus={e => (e.currentTarget.style.borderColor = 'var(--g)')}
              onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,.15)')}
              autoComplete="off"
            />
          </div>
          <button
            id="verify-btn"
            type="submit"
            className="cta"
            style={{ padding:'14px 32px', borderRadius:10, fontSize:14, fontWeight:700 }}
          >
            Verify Now
          </button>
        </form>

        <p style={{ fontSize:12, color:'rgba(255,255,255,.35)', marginTop:14, letterSpacing:'.06em' }}>
          Format: CERT-YYYY-XXXX &nbsp;·&nbsp; e.g. CERT-2026-0001
        </p>

        {/* Feature cards */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, marginTop:56, maxWidth:760, width:'100%' }}>
          {[
            { icon: CheckCircle, title:'Instant Verification', desc:'Real-time lookup from our secure database.', color:'rgba(22,163,74,.8)' },
            { icon: Shield,      title:'Tamper-Proof',         desc:'SHA-256 cryptographic hash per certificate.', color:'var(--g)' },
            { icon: QrCode,      title:'QR Code Support',      desc:'Scan the QR code on any printed certificate.', color:'rgba(99,179,237,.8)' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} style={{ padding:'22px 18px', borderRadius:14, background:'rgba(255,255,255,.06)', border:'1px solid rgba(255,255,255,.1)', textAlign:'center', backdropFilter:'blur(8px)' }}>
              <Icon size={28} color={color} style={{ marginBottom:12 }} />
              <div style={{ fontWeight:700, color:'#fff', fontSize:14, marginBottom:6 }}>{title}</div>
              <div style={{ fontSize:12.5, color:'rgba(255,255,255,.55)' }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{ background:'var(--n3)', borderTop:'1px solid rgba(249,186,28,.15)', padding:'20px 28px', textAlign:'center' }}>
        <p style={{ fontSize:12, color:'rgba(255,255,255,.3)', letterSpacing:'.08em' }}>
          © {new Date().getFullYear()} {BRANDING.authority} · All certificate verifications are logged for security purposes.
        </p>
      </div>
    </div>
  )
}
