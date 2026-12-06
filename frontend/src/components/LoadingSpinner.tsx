interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  text?: string
}

export default function LoadingSpinner({ size = 'md', text }: LoadingSpinnerProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div className={`spinner spinner-${size}`} />
      {text && <p style={{ fontSize: 13, color: 'var(--m)' }}>{text}</p>}
    </div>
  )
}
