// ─── Central branding configuration ──────────────────────────────────────
// Every value can be overridden at build time with a VITE_* environment
// variable (see frontend/.env.example). Defaults are intentionally generic so
// the project can be published and re-used without leaking an organisation's
// identity.
const env = import.meta.env

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, '')
const stripProtocol = (value: string) =>
  value.replace(/^https?:\/\//i, '').replace(/\/+$/, '')

export const BRANDING = {
  /** Full legal / display name of the organisation. */
  organization: env.VITE_ORG_NAME || 'Acme Training Center',
  /** Short word-mark shown in the logo (usually an acronym). */
  shortName: env.VITE_ORG_SHORT_NAME || 'ACME',
  /** Product word shown next to the short name (e.g. "Verify"). */
  productName: env.VITE_PRODUCT_NAME || 'Verify',
  /** Body that appears to have issued the certificates. */
  authority: env.VITE_ORG_AUTHORITY || 'Acme Training Authority',
  /** Public URL where this portal is hosted (used for QR codes / links). */
  publicUrl: trimTrailingSlash(
    env.VITE_PUBLIC_URL || 'https://verify.example.com'
  ),
  /** Contact address shown to users. */
  supportEmail: env.VITE_SUPPORT_EMAIL || 'support@example.com',
}

/** Hostname of the public portal, for display (e.g. "verify.example.com"). */
export const PORTAL_HOST = stripProtocol(BRANDING.publicUrl)

/** Build an absolute URL on the public portal. */
export function portalUrl(path = '') {
  return `${BRANDING.publicUrl}${path.startsWith('/') ? path : `/${path}`}`
}
