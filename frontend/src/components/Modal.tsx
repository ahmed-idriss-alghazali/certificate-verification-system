import { X } from 'lucide-react'
import { useEffect } from 'react'

interface ModalProps {
  isOpen:   boolean
  onClose:  () => void
  title:    string
  children: React.ReactNode
  size?:    'sm' | 'md' | 'lg'
}

export default function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="modal-overlay animate-fade" onClick={onClose}>
      <div
        className={`modal-box ${size === 'lg' ? 'modal-box-lg' : ''} animate-up`}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className="sf" style={{ fontSize: 18, color: '#fff' }}>{title}</h2>
            <button
              onClick={onClose}
              style={{ background: 'rgba(255,255,255,.1)', border: 0, width: 30, height: 30,
                       borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
                       color: '#fff', cursor: 'pointer', transition: 'background .2s' }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,.2)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,.1)')}
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
