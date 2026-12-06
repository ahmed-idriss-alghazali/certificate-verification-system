// ─── Auth ─────────────────────────────────────────────────────────────────
export interface User {
  id:        string
  full_name: string
  email:     string
  role:      'super_admin' | 'training_officer'
  created_at?: string
}

export interface AuthState {
  user:  User | null
  token: string | null
}

// ─── Certificate (matches the 5 Excel columns exactly) ────────────────────
export interface Certificate {
  certificate_id: string
  employee_name:  string
  program_name:   string
  issue_date:     string
  trainer_name:   string | null
}

export interface CreateCertificateForm {
  certificate_id: string   // optional — auto-generated if blank
  employee_name:  string
  program_name:   string
  issue_date:     string
  trainer_name:   string
}

// ─── Verification ─────────────────────────────────────────────────────────
export interface VerificationResult {
  found:          boolean
  status:         'VALID' | 'NOT_FOUND'
  certificate_id?: string
  employee_name?:  string
  program_name?:   string
  issue_date?:     string
  trainer_name?:   string | null
  certificate_type?: string | null
  verified_at:     string
  message?:        string
}

// ─── Reports ──────────────────────────────────────────────────────────────
export interface DashboardStats {
  total_certificates: number
  issued_this_month:  number
  valid:              number
  revoked:            number
  expired:            number
  suspended:          number
  top_programs:       { program_name: string; cert_count: string }[]
  monthly_trend:      { month: string; count: string }[]
  recent_verifications: unknown[]
}

// ─── API Responses ────────────────────────────────────────────────────────
export interface PaginatedResponse<T> {
  total: number
  page:  number
  limit: number
  data:  T[]
}
