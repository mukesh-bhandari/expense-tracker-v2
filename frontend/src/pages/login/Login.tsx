import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Lock, Mail, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { login } from '../../api/auth'
import { useAuth } from '../../hooks/useAuth'
import { AuthLayout, Button, Field, PasswordField } from '../../components/ui'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [keepSignedIn] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setIsAuthenticated, setUser } = useAuth()

  const encodedRedirect = searchParams.get('redirect')
  const redirectUrl = encodedRedirect ? decodeURIComponent(encodedRedirect) : null

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    try {
      const data = await login({ email, password, keepSignedIn })
      setIsAuthenticated(true)
      if (data.user) setUser(data.user)
      toast.success('Welcome back!')
      navigate(redirectUrl || '/rooms')
    } catch (error) {
      console.error('Error logging in:', error)
      toast.error(error instanceof Error ? error.message : 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const goToSignup = () => {
    const params = new URLSearchParams()
    if (redirectUrl) params.set('redirect', encodeURIComponent(redirectUrl))
    navigate(params.toString() ? `/signup?${params.toString()}` : '/signup')
  }

  return (
    <AuthLayout>
      <div>
        <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
          Welcome back.
        </h1>
        <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
          Sign in to keep your shared expenses
          <br className="hidden sm:block" /> and balances in sync.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <Field
          label="Email"
          type="email"
          placeholder="you@gmail.com"
          icon={<Mail size={16} />}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          disabled={isLoading}
          required
          autoFocus
        />

        <div>
          <PasswordField
            label="Password"
            placeholder="Enter your password"
            icon={<Lock size={16} />}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            disabled={isLoading}
            required
          />
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/forgot-password')}
              className="rounded-md text-[11.5px] font-semibold text-pine hover:text-pine-dark"
            >
              Forgot password?
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isLoading}
          disabled={!email || !password}
          iconRight={!isLoading ? <ArrowRight size={17} /> : undefined}
        >
          {isLoading ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="mt-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[10.5px] text-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="mt-5 text-center">
        <p className="text-xs text-muted">New to ExpenseTracker?</p>
        <Button variant="secondary" fullWidth className="mt-3 bg-transparent" onClick={goToSignup}>
          Create an account
        </Button>
      </div>

      <div className="mt-7 flex items-center gap-3 rounded-[20px] bg-deep px-4 py-4 text-paper">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-lime">
          <ShieldCheck size={19} />
        </span>
        <div>
          <p className="text-[12.5px] font-semibold">Your rooms stay private</p>
          <p className="mt-0.5 text-[10.5px] leading-relaxed text-mint2">
            Only invited members can see expenses and balances.
          </p>
        </div>
      </div>

      <p className="mt-6 text-center text-[10px] text-muted">
        Secure sign-in · invite-only rooms
      </p>
    </AuthLayout>
  )
}

export default Login
