import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
export default function CreateCertificate() {
  const navigate = useNavigate()
  useEffect(() => { navigate('/certificates', { replace: true }) }, [navigate])
  return null
}
