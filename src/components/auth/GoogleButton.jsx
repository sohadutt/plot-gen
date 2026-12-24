import { GoogleLogin } from '@react-oauth/google'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { useAuth } from '../../contexts/AuthContext'

export function GoogleButton({ redirectTo = '/dashboard' }) {
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const container = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!container.current) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) return null

  const failed = () => toast.error('Google sign-in failed. Please try again.')
  const signIn = async ({ credential }) => {
    if (!credential) return failed()
    try {
      await loginWithGoogle(credential)
      navigate(redirectTo, { replace: true })
    } catch {
      failed()
    }
  }
  return (
    <>
      <div ref={container} className="google-login flex justify-center">
        {width > 0 && <GoogleLogin onSuccess={signIn} onError={failed} shape="pill" width={width} text="continue_with" />}
      </div>
      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-xs text-ink-muted">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>
    </>
  )
}
