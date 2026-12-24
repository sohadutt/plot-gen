import { useState } from 'react'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { Link, useNavigate, useLocation } from 'react-router'
import { toast } from 'sonner'
import { AuthLayout } from '../components/auth/AuthLayout'
import { GoogleButton } from '../components/auth/GoogleButton'
import { PasswordInput } from '../components/auth/PasswordInput'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = location.state?.from || '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const user = await login(email.trim(), password)
      toast.success(`Welcome back, ${user.name.split(' ')[0]}.`)
      navigate(redirectTo, { replace: true })
    } catch (error) {
      if (error?.response?.status === 403) {
        toast.error('Verify your email first. Request a new code if needed.')
        navigate('/verify-email', { state: { email: email.trim() } })
        return
      }
      const message = error?.response?.data?.message || 'Incorrect email or password.'
      toast.error(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      description="Sign in to continue to Floor Planner"
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium text-primary hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <GoogleButton redirectTo={redirectTo} />

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email">Email address</label>
            <div className="auth-field">
              <Mail aria-hidden />
              <Input id="email" autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="password">Password</label>
              <Link to="/forgot-password" className="text-[13px] text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="auth-field">
              <LockKeyhole aria-hidden />
              <PasswordInput id="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
            </div>
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
            {!submitting && <ArrowRight aria-hidden />}
          </Button>
        </form>
      </div>
    </AuthLayout>
  )
}
