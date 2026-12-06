import { useState, FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.tsx'
import toast from 'react-hot-toast'
import { BRANDING } from '../config/branding'

export default function Login() {
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPwd,  setShowPwd]  = useState(false)
  const [loading,  setLoading]  = useState(false)
  const { login }  = useAuth()
  const navigate   = useNavigate()

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      await login(email, password)
      navigate('/dashboard', { replace: true })
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Login failed. Please try again.'
      toast.error(msg)
    } finally { setLoading(false) }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(ellipse at 65% 30%, #1F253C 0%, #111527 55%, #0A0D1B 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{ width: '100%', maxWidth: 440 }} className="animate-up">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: '.35em', color: 'var(--g)', fontWeight: 700, textTransform: 'uppercase', marginBottom: 8 }}>
            Certificate Verification System
          </div>
          <div className="sf" style={{ fontSize: 36, color: '#fff', letterSpacing: '.18em' }}>
            {BRANDING.shortName.toUpperCase()}
          </div>
          <div style={{ width: 48, height: 3, background: 'var(--g)', margin: '10px auto 0', borderRadius: 2 }} />
        </div>

        {/* Card */}
        <div style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 40px 100px rgba(0,0,0,.4)' }}>
          {/* Card header */}
          <div style={{ background: 'var(--s)', borderBottom: '1px solid var(--ln)', padding: '22px 28px' }}>
            <h1 className="sf" style={{ fontSize: 20, color: 'var(--n)' }}>Admin Login</h1>
            <p style={{ fontSize: 13, color: 'var(--m)', marginTop: 4 }}>Sign in to manage certificates</p>
          </div>

          {/* Form */}
          <div style={{ padding: '28px' }}>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="input-label" htmlFor="email">Email Address</label>
                <div className="search-wrap">
                  <Mail size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--m)', pointerEvents:'none' }} />
                  <input
                    id="email" type="email" value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="input" style={{ paddingLeft: 38 }}
                    placeholder="admin@example.com"
                    required autoComplete="email"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="input-label" htmlFor="password">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--m)', pointerEvents:'none' }} />
                  <input
                    id="password" type={showPwd ? 'text' : 'password'} value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="input" style={{ paddingLeft: 38, paddingRight: 42 }}
                    placeholder="••••••••"
                    required autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPwd(v => !v)}
                    style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)',
                             background:'none', border:0, color:'var(--m)', cursor:'pointer', padding:4 }}>
                    {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary" style={{ width:'100%', padding:'13px 20px', marginTop: 8 }}>
                {loading
                  ? <><div className="spinner spinner-sm" style={{ borderColor:'rgba(249,186,28,.3)', borderTopColor:'var(--g)' }} /> Signing in...</>
                  : <><span>Sign In</span><ArrowRight size={16} /></>
                }
              </button>
            </form>

            <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid var(--ln)', textAlign: 'center' }}>
              <a href="/verify" style={{ fontSize: 13, color: 'var(--m)' }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--n)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--m)')}>
                ← Go to Public Verification Portal
              </a>
            </div>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 11, color: 'rgba(255,255,255,.25)', marginTop: 20, letterSpacing: '.06em' }}>
          © {new Date().getFullYear()} {BRANDING.authority}. All rights reserved.
        </p>
      </div>
    </div>
  )
}
