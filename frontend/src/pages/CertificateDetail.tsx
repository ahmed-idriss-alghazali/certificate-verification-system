// This page is no longer used — certificates are managed directly from the Certificates list page.
// Redirected to /certificates for backwards compatibility.
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
export default function CertificateDetail() {
  const navigate = useNavigate()
  useEffect(() => { navigate('/certificates', { replace: true }) }, [navigate])
  return null
}
