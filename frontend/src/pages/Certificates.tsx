import { useCallback, useEffect, useState } from 'react'
import { Award, Plus, Search, ChevronLeft, ChevronRight, Download, Pencil, Trash2, X, RefreshCw } from 'lucide-react'
import { certificatesApi } from '../services/api'
import api from '../services/api'
import type { Certificate, CreateCertificateForm } from '../types'
import PageHeader from '../components/PageHeader'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const EMPTY: CreateCertificateForm = {
  certificate_id: '', employee_name: '', program_name: '', issue_date: '', trainer_name: '',
}

export default function Certificates() {
  const [certs,    setCerts]    = useState<Certificate[]>([])
  const [total,    setTotal]    = useState(0)
  const [page,     setPage]     = useState(1)
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')
  const [input,    setInput]    = useState('')
  const [modal,    setModal]    = useState<'create' | 'edit' | null>(null)
  const [editing,  setEditing]  = useState<Certificate | null>(null)
  const [form,     setForm]     = useState<CreateCertificateForm>(EMPTY)
  const [saving,   setSaving]   = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const LIMIT = 20

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await certificatesApi.list({ page, limit: LIMIT, search })
      setCerts(data.data); setTotal(data.total)
    } catch { toast.error('Failed to load certificates') }
    finally { setLoading(false) }
  }, [page, search])

  async function refresh() {
    setRefreshing(true)
    try {
      await api.post('/cache/clear').catch(() => {})  // bust server cache
      const { data } = await certificatesApi.list({ page, limit: LIMIT, search })
      setCerts(data.data); setTotal(data.total)
      toast.success('Certificate data refreshed')
    } catch { toast.error('Refresh failed') }
    finally { setRefreshing(false) }
  }

  useEffect(() => { load() }, [load])

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY, issue_date: new Date().toISOString().split('T')[0] })
    setModal('create')
  }

  function openEdit(c: Certificate) {
    setEditing(c)
    setForm({
      certificate_id: c.certificate_id,
      employee_name:  c.employee_name,
      program_name:   c.program_name,
      issue_date:     c.issue_date,
      trainer_name:   c.trainer_name ?? '',
    })
    setModal('edit')
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.employee_name.trim()) return toast.error('Employee name is required')
    if (!form.program_name.trim())  return toast.error('Program name is required')
    if (!form.issue_date.trim())    return toast.error('Issue date is required')
    setSaving(true)
    try {
      if (modal === 'edit' && editing) {
        await certificatesApi.update(editing.certificate_id, form)
        toast.success('Certificate updated')
      } else {
        const { data } = await certificatesApi.create(form)
        toast.success(`Certificate ${data.certificate_id} issued!`)
      }
      setModal(null); load()
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Save failed')
    } finally { setSaving(false) }
  }

  async function handleDelete(certId: string) {
    if (!confirm(`Delete certificate ${certId}? This cannot be undone.`)) return
    setDeleting(certId)
    try {
      await certificatesApi.delete(certId)
      toast.success('Certificate deleted')
      load()
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error ?? 'Delete failed')
    } finally { setDeleting(null) }
  }

  async function downloadPdf(certId: string) {
    try {
      const res = await api.get(`/certificates/${certId}/pdf`, { responseType: 'blob' })
      const url = URL.createObjectURL(res.data as Blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `Certificate-${certId}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch {
      toast.error('Download failed')
    }
  }

  const totalPages = Math.ceil(total / LIMIT)

  const field = (label: string, key: keyof CreateCertificateForm, opts?: { type?: string; placeholder?: string; mono?: boolean; required?: boolean }) => (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label className="input-label">{label} {opts?.required !== false && <span style={{ color: 'var(--err)' }}>*</span>}</label>
      <input
        type={opts?.type ?? 'text'}
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        className="input"
        placeholder={opts?.placeholder}
        style={opts?.mono ? { fontFamily: 'monospace', letterSpacing: '.04em' } : undefined}
      />
    </div>
  )

  return (
    <div className="animate-fade" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PageHeader
        title="Certificates"
        subtitle={`${total.toLocaleString()} certificates in the system`}
        icon={Award}
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={refresh} disabled={refreshing} className="btn btn-ghost" title="Reload certificate data">
              <RefreshCw size={15} style={{ animation: refreshing ? 'spin 1s linear infinite' : 'none' }} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button onClick={openCreate} className="btn btn-primary">
              <Plus size={15} /> Issue Certificate
            </button>
          </div>
        }
      />

      {/* Search */}
      <form onSubmit={e => { e.preventDefault(); setSearch(input); setPage(1) }}
        style={{ display: 'flex', gap: 8 }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--m)', pointerEvents: 'none' }} />
          <input type="text" value={input} onChange={e => setInput(e.target.value)}
            placeholder="Search certificate ID, employee name, program..."
            className="input" style={{ paddingLeft: 38 }} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm">Search</button>
        {search && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setInput(''); setPage(1) }}>Clear</button>}
      </form>

      {/* Table */}
      <div className="card-sm">
        {loading ? (
          <div style={{ padding: '60px 0', display: 'flex', justifyContent: 'center' }}>
            <LoadingSpinner text="Loading certificates..." />
          </div>
        ) : (
          <>
            <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Certificate ID</th>
                    <th>Employee Name</th>
                    <th>Program</th>
                    <th>Issue Date</th>
                    <th>Trainer</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certs.length === 0 ? (
                    <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--m)' }}>
                      No certificates yet.{' '}
                      <button onClick={openCreate} style={{ color: 'var(--n)', fontWeight: 700, background: 'none', border: 0, cursor: 'pointer' }}>
                        Issue the first one →
                      </button>
                    </td></tr>
                  ) : certs.map(c => (
                    <tr key={c.certificate_id}>
                      <td>
                        <span style={{ fontFamily: 'monospace', fontSize: 12.5, fontWeight: 700, color: 'var(--n)', background: 'rgba(46,16,101,.06)', padding: '2px 8px', borderRadius: 5 }}>
                          {c.certificate_id}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, color: 'var(--n)' }}>{c.employee_name}</td>
                      <td style={{ color: 'var(--ink)', fontSize: 13 }}>{c.program_name}</td>
                      <td style={{ fontSize: 13, color: 'var(--m)', whiteSpace: 'nowrap' }}>
                        {c.issue_date ? (() => { try { return format(new Date(c.issue_date), 'dd MMM yyyy') } catch { return c.issue_date } })() : '—'}
                      </td>
                      <td style={{ fontSize: 13, color: 'var(--m)' }}>{c.trainer_name || '—'}</td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                          <button onClick={() => downloadPdf(c.certificate_id)} className="btn btn-ghost btn-sm" title="Download PDF" style={{ padding: '5px 8px' }}>
                            <Download size={13} />
                          </button>
                          <button onClick={() => openEdit(c)} className="btn btn-ghost btn-sm" title="Edit" style={{ padding: '5px 8px' }}>
                            <Pencil size={13} />
                          </button>
                          <button onClick={() => handleDelete(c.certificate_id)} disabled={deleting === c.certificate_id}
                            className="btn btn-ghost btn-sm" title="Delete" style={{ padding: '5px 8px', color: '#dc2626' }}>
                            {deleting === c.certificate_id ? '…' : <Trash2 size={13} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <div className="pagination-info">{((page - 1) * LIMIT) + 1}–{Math.min(page * LIMIT, total)} of {total}</div>
                <div className="pagination-btns">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="page-btn"><ChevronLeft size={14} /></button>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--n)', padding: '0 8px' }}>{page}/{totalPages}</span>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="page-btn"><ChevronRight size={14} /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(46,16,101,.55)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
        }} onClick={e => { if (e.target === e.currentTarget) setModal(null) }}>
          <div style={{ background: '#fff', borderRadius: 18, padding: 28, width: '100%', maxWidth: 520, boxShadow: '0 24px 64px rgba(46,16,101,.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 17, fontWeight: 800, color: 'var(--n)' }}>
                {modal === 'edit' ? 'Edit Certificate' : 'Issue New Certificate'}
              </div>
              <button onClick={() => setModal(null)} style={{ background: 'none', border: 0, cursor: 'pointer', color: 'var(--m)' }}><X size={18} /></button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {field('Certificate ID', 'certificate_id', { placeholder: 'e.g. CERT-2026-0004', mono: true })}
              {field('Employee Name', 'employee_name', { placeholder: 'Ahmed Al-Mansouri' })}
              {field('Program Name', 'program_name', { placeholder: 'Workplace Safety Fundamentals' })}
              {field('Issue Date', 'issue_date', { type: 'date' })}
              {field('Trainer Name', 'trainer_name', { placeholder: 'Optional', required: false })}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', paddingTop: 8 }}>
                <button type="button" onClick={() => setModal(null)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary" style={{ minWidth: 160 }}>
                  {saving ? 'Saving...' : modal === 'edit' ? 'Update' : 'Issue Certificate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
