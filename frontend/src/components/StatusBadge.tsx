import { CheckCircle, XCircle, Clock, AlertTriangle, HelpCircle } from 'lucide-react'

type StatusType = 'valid' | 'revoked' | 'expired' | 'suspended' | 'NOT_FOUND' | 'VALID' | 'REVOKED' | 'EXPIRED' | 'SUSPENDED'

interface StatusBadgeProps {
  status: StatusType
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
}

const CFG = {
  valid:     { label: 'VALID',     icon: CheckCircle,   cls: 'badge-valid'     },
  VALID:     { label: 'VALID',     icon: CheckCircle,   cls: 'badge-valid'     },
  revoked:   { label: 'REVOKED',   icon: XCircle,       cls: 'badge-revoked'   },
  REVOKED:   { label: 'REVOKED',   icon: XCircle,       cls: 'badge-revoked'   },
  expired:   { label: 'EXPIRED',   icon: Clock,         cls: 'badge-expired'   },
  EXPIRED:   { label: 'EXPIRED',   icon: Clock,         cls: 'badge-expired'   },
  suspended: { label: 'SUSPENDED', icon: AlertTriangle, cls: 'badge-suspended' },
  SUSPENDED: { label: 'SUSPENDED', icon: AlertTriangle, cls: 'badge-suspended' },
  NOT_FOUND: { label: 'NOT FOUND', icon: HelpCircle,    cls: 'badge-notfound'  },
}

const ICON_SZ = { sm: 11, md: 12, lg: 14 }

export default function StatusBadge({ status, size = 'md', showIcon = true }: StatusBadgeProps) {
  const cfg = CFG[status as keyof typeof CFG] ?? CFG['NOT_FOUND']
  const Icon = cfg.icon
  const sz = size === 'lg' ? { padding: '5px 14px', fontSize: 12 } : size === 'sm' ? { padding: '2px 8px', fontSize: 10 } : {}
  return (
    <span className={`badge ${cfg.cls}`} style={sz}>
      {showIcon && <Icon size={ICON_SZ[size]} />}
      {cfg.label}
    </span>
  )
}
