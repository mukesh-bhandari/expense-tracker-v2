import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Check, Lock, Mail, ShieldCheck, User, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { sendCode, signup, verifyCode } from '../../api/auth'
import { useAuth } from '../../hooks/useAuth'
import {
  AuthBackButton,
  AuthLayout,
  Button,
  Field,
  OtpInput,
  PasswordField,
  Stepper,
} from '../../components/ui'

function Signup() {
  const [currentStep, setCurrentStep] = useState(() => {
    const skipVerification = new URLSearchParams(window.location.search).get('skipVerification') === 'true'
    return skipVerification ? 3 : 1
  })
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [canResendOtp, setCanResendOtp] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)

  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setIsAuthenticated, setUser } = useAuth()
  const inviteEmail = searchParams.get('email') || ''
  const encodedRedirect = searchParams.get('redirect')
  const redirectUrl = encodedRedirect ? decodeURIComponent(encodedRedirect) : null

  useEffect(() => {
    if (inviteEmail) setEmail(inviteEmail)
  }, [inviteEmail])

  useEffect(() => {
    if (currentStep === 2 && resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
    if (resendTimer === 0) setCanResendOtp(true)
  }, [currentStep, resendTimer])

  const handleEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    const trimmedEmail = email.trim()
    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(trimmedEmail)) {
      toast.error('Please enter a valid Gmail address.')
      setIsLoading(false)
      return
    }
    setEmail(trimmedEmail)
    try {
      await sendCode({ email: trimmedEmail })
      setCurrentStep(2)
      setResendTimer(60)
      setCanResendOtp(false)
      toast.success('Verification code sent to your email')
    } catch (error) {
      console.error('Error sending OTP:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleOtpSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    const otpCode = otp.join('')
    if (otpCode.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP.')
      setIsLoading(false)
      return
    }
    try {
      await verifyCode({ email, code: otpCode })
      setCurrentStep(3)
      toast.success('Email verified successfully')
    } catch (error) {
      console.error('Error verifying OTP:', error)
      toast.error(error instanceof Error ? error.message : 'Invalid OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      await sendCode({ email })
      setOtp(['', '', '', '', '', ''])
      setResendTimer(60)
      setCanResendOtp(false)
      toast.success('New verification code sent')
    } catch (error) {
      console.error('Error resending OTP:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to resend OTP. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignupComplete = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.')
      setIsLoading(false)
      return
    }
    try {
      const data = await signup({ email, username, password })
      setIsAuthenticated(true)
      if (data.user) setUser(data.user)
      toast.success('Account created successfully!')
      navigate(redirectUrl || '/rooms')
    } catch (error) {
      console.error('Error completing signup:', error)
      toast.error(error instanceof Error ? error.message : 'Signup failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const goBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const goToLogin = () => {
    const params = new URLSearchParams()
    if (redirectUrl) params.set('redirect', encodeURIComponent(redirectUrl))
    navigate(params.toString() ? `/login?${params.toString()}` : '/login')
  }

  const passwordMatches = Boolean(password && confirmPassword && password === confirmPassword)
  const resendLabel = `${Math.floor(resendTimer / 60)}:${String(resendTimer % 60).padStart(2, '0')}`
  const hasInviteContext = Boolean(inviteEmail || redirectUrl)

  return (
    <AuthLayout topRight={currentStep > 1 ? <AuthBackButton onClick={goBack} /> : undefined}>
      <Stepper active={currentStep} />

      {currentStep === 1 && (
        <>
          <div className="mt-7">
            <h1 className="text-[31px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Create your account.
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
              Start with your Gmail address —
              <br className="hidden sm:block" /> we’ll send a 6-digit code to verify it.
            </p>
          </div>

          <form onSubmit={handleEmailSubmit} className="mt-7 space-y-4" noValidate>
            <Field
              label="Gmail address"
              type="email"
              placeholder="you@gmail.com"
              icon={<Mail size={16} />}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isLoading}
              helper="Use the Gmail address you check most."
              autoComplete="email"
              required
              autoFocus
            />
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={!email}
              icon={<Mail size={16} />}
            >
              {isLoading ? 'Sending code…' : 'Send verification code'}
            </Button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-muted">
            Already have an account?{' '}
            <button type="button" onClick={goToLogin} className="font-semibold text-pine hover:text-pine-dark">
              Sign in
            </button>
          </p>

          <div className="mt-8 rounded-[24px] border border-line bg-paper p-5">
            <p className="eyebrow text-muted">One account, every room</p>
            <div className="mt-4 space-y-3.5">
              {[
                ['Create or join rooms', 'Trips, rent, team lunches — kept separate.'],
                ['Split your way', 'Equal by default. Custom when it matters.'],
                ['Settle up clearly', 'See who owes whom and mark it paid.'],
              ].map(([title, text]) => (
                <div key={title} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Check size={14} strokeWidth={2.3} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-ink">{title}</p>
                    <p className="mt-0.5 text-[10.5px] leading-relaxed text-muted">{text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {currentStep === 2 && (
        <>
          <div className="mt-7">
            <h1 className="text-[31px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Check your inbox.
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
              We sent a 6-digit code to
              <br />
              <span className="font-medium text-ink2">{email}</span>
            </p>
          </div>

          <form onSubmit={handleOtpSubmit} className="mt-7 space-y-4">
            <OtpInput value={otp} onChange={setOtp} disabled={isLoading} autoFocus />
            <p className="text-center text-[11px] text-muted">Enter the 6-digit code from your email</p>
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={otp.some((digit) => !digit)}
              icon={<ShieldCheck size={16} />}
            >
              {isLoading ? 'Verifying…' : 'Verify email'}
            </Button>
          </form>

          <p className="mt-4 text-center text-[11.5px] text-muted">
            Didn’t get it?{' '}
            {canResendOtp ? (
              <button
                type="button"
                onClick={() => void handleResendOtp()}
                disabled={isLoading}
                className="font-semibold text-pine hover:text-pine-dark disabled:opacity-50"
              >
                Resend verification code
              </button>
            ) : (
              <span>Resend code in {resendLabel}</span>
            )}
          </p>

          <Button
            variant="secondary"
            fullWidth
            className="mt-4 bg-transparent"
            onClick={() => setCurrentStep(1)}
            disabled={isLoading}
          >
            Use a different email
          </Button>

          <div className="mt-7 rounded-[22px] border border-line bg-paper p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] bg-pine-soft text-pine">
                {hasInviteContext ? <UserPlus size={19} /> : <ShieldCheck size={19} />}
              </span>
              <div>
                <p className="text-[13px] font-semibold text-ink">
                  {hasInviteContext ? 'Joining a room?' : 'Keep this code private'}
                </p>
                <p className="mt-1 text-[10.5px] leading-[1.5] text-muted">
                  {hasInviteContext
                    ? 'Verifying your email unlocks the invite waiting for you.'
                    : 'It expires in 10 minutes and can only be used once.'}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-[11.5px] text-muted">
            Already verified?{' '}
            <button type="button" onClick={goToLogin} className="font-semibold text-pine hover:text-pine-dark">
              Sign in
            </button>
          </p>
        </>
      )}

      {currentStep === 3 && (
        <>
          <div className="mt-7">
            <h1 className="text-[31px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Make it yours.
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
              Choose a username and a password
              <br className="hidden sm:block" /> you’ll use to sign in.
            </p>
          </div>

          <form onSubmit={handleSignupComplete} className="mt-6 space-y-3.5">
            <Field
              label="Username"
              placeholder="Choose a username"
              icon={<User size={16} />}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              disabled={isLoading}
              autoComplete="username"
              required
              autoFocus
            />
            <PasswordField
              label="Password"
              placeholder="Create a strong password"
              icon={<Lock size={16} />}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              required
            />
            <PasswordField
              label="Confirm password"
              placeholder="Confirm your password"
              icon={<Lock size={16} />}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              required
            />
            {passwordMatches && (
              <p className="flex items-center gap-1.5 text-[10.5px] font-medium text-pine">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mint">
                  <Check size={10} strokeWidth={2.5} />
                </span>
                Both passwords match
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={!username || !password || !confirmPassword}
              icon={<UserPlus size={16} />}
              className="mt-2"
            >
              {isLoading ? 'Creating account…' : 'Create account'}
            </Button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-muted">
            Already have an account?{' '}
            <button type="button" onClick={goToLogin} className="font-semibold text-pine hover:text-pine-dark">
              Sign in
            </button>
          </p>

          <p className="mt-8 flex items-center justify-center gap-2 text-center text-[10px] text-muted">
            <ShieldCheck size={14} />
            Email verified. You’re one step from your rooms.
          </p>
        </>
      )}
    </AuthLayout>
  )
}

export default Signup
