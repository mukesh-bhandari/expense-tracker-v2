import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Info, Lock, Mail, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { resetPassword, sendCode, verifyCode } from '../../api/auth'
import {
  AuthBackButton,
  AuthLayout,
  Button,
  Field,
  OtpInput,
  PasswordField,
  Stepper,
} from '../../components/ui'

function ForgotPassword() {
  const [currentStep, setCurrentStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [canResendOtp, setCanResendOtp] = useState(false)
  const [resendTimer, setResendTimer] = useState(60)
  const navigate = useNavigate()

  useEffect(() => {
    if (currentStep === 2 && resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
    if (currentStep === 2 && resendTimer === 0) setCanResendOtp(true)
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
      await sendCode({ email: trimmedEmail, purpose: 'password_reset' })
      setCurrentStep(2)
      setResendTimer(60)
      setCanResendOtp(false)
      toast.success('Reset code sent to your email')
    } catch (error) {
      console.error('Error sending reset code:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to send reset code. Please try again.')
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
      toast.error('Please enter the complete 6-digit code.')
      setIsLoading(false)
      return
    }
    try {
      await verifyCode({ email, code: otpCode, purpose: 'password_reset' })
      setCurrentStep(3)
      toast.success('Code verified successfully')
    } catch (error) {
      console.error('Error verifying code:', error)
      toast.error(error instanceof Error ? error.message : 'Invalid code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendOtp = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      await sendCode({ email, purpose: 'password_reset' })
      setOtp(['', '', '', '', '', ''])
      setResendTimer(60)
      setCanResendOtp(false)
      toast.success('New reset code sent')
    } catch (error) {
      console.error('Error resending reset code:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to resend reset code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isLoading) return
    setIsLoading(true)
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.')
      setIsLoading(false)
      return
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters.')
      setIsLoading(false)
      return
    }
    try {
      await resetPassword({ email, code: otp.join(''), newPassword })
      toast.success('Password reset successful! Please log in.')
      navigate('/login')
    } catch (error) {
      console.error('Error resetting password:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to reset password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const goBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const resendLabel = `${Math.floor(resendTimer / 60)}:${String(resendTimer % 60).padStart(2, '0')}`
  const longEnough = newPassword.length >= 8
  const matches = Boolean(newPassword && confirmPassword && newPassword === confirmPassword)

  return (
    <AuthLayout topRight={currentStep > 1 ? <AuthBackButton onClick={goBack} /> : undefined}>
      <Stepper active={currentStep} labels={['Email', 'Verify', 'Reset']} />

      {currentStep === 1 && (
        <>
          <div className="mt-7">
            <h1 className="text-[31px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Forgot password?
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
              Enter your Gmail address and we’ll send
              <br className="hidden sm:block" /> a 6-digit reset code.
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
              helper="We’ll only use this to send your reset code."
              disabled={isLoading}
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
              {isLoading ? 'Sending code…' : 'Send reset code'}
            </Button>
          </form>

          <p className="mt-5 text-center text-[11.5px] text-muted">
            Remember your password?{' '}
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="font-semibold text-pine hover:text-pine-dark"
            >
              Sign in
            </button>
          </p>

          <div className="mt-8 rounded-[24px] border border-line bg-paper p-5">
            <p className="eyebrow text-muted">How reset works</p>
            <div className="mt-4 space-y-4">
              {['We email you a 6-digit code', 'You verify it in the next step', 'You choose a new password'].map(
                (text, index) => (
                  <div key={text} className="flex items-center gap-3">
                    <span
                      className={
                        index === 0
                          ? 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pine text-[10px] font-bold text-paper'
                          : 'flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pine-soft text-[10px] font-bold text-pine'
                      }
                    >
                      {index + 1}
                    </span>
                    <p className="text-xs text-ink2">{text}</p>
                  </div>
                ),
              )}
            </div>
          </div>
        </>
      )}

      {currentStep === 2 && (
        <>
          <div className="mt-7">
            <h1 className="text-[31px] font-semibold leading-[1.08] tracking-[-0.03em] text-ink">
              Enter the code.
            </h1>
            <p className="mt-3 text-[13.5px] leading-[1.55] text-muted">
              We sent a 6-digit code to
              <br />
              <span className="font-medium text-ink2">{email}</span>
            </p>
          </div>

          <form onSubmit={handleOtpSubmit} className="mt-7 space-y-4">
            <OtpInput value={otp} onChange={setOtp} disabled={isLoading} autoFocus />
            <p className="text-center text-[11px] text-muted">Enter the code from your email</p>
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={otp.some((digit) => !digit)}
              icon={<ShieldCheck size={16} />}
            >
              {isLoading ? 'Verifying…' : 'Verify code'}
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
                Resend reset code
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

          <div className="mt-7 flex items-start gap-3 rounded-[20px] border border-[#CFE7DB] bg-pine-soft px-4 py-4">
            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-pine" />
            <div>
              <p className="text-xs font-semibold text-ink">Keep this code private</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                Codes are single-use and tied to your email.
              </p>
            </div>
          </div>
        </>
      )}

      {currentStep === 3 && (
        <>
          <div className="mt-7">
            <h1 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.03em] text-ink">
              Choose a new
              <br />
              password.
            </h1>
            <p className="mt-3 text-[13px] leading-[1.55] text-muted">
              Use at least 8 characters. You’ll use it the
              <br className="hidden sm:block" /> next time you sign in.
            </p>
          </div>

          <form onSubmit={handlePasswordReset} className="mt-6 space-y-3.5">
            <PasswordField
              label="New password"
              placeholder="Enter new password"
              icon={<Lock size={16} />}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              required
              autoFocus
            />
            <PasswordField
              label="Confirm password"
              placeholder="Confirm new password"
              icon={<Lock size={16} />}
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              required
            />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-[16px] border border-[#CFE7DB] bg-pine-soft px-3.5 py-3">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-pine">
                <span
                  className={
                    longEnough
                      ? 'flex h-4 w-4 items-center justify-center rounded-full bg-pine text-white'
                      : 'h-4 w-4 rounded-full border-[1.5px] border-pine/50'
                  }
                >
                  {longEnough && <Check size={10} strokeWidth={2.5} />}
                </span>
                8+ characters
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-pine">
                <span
                  className={
                    matches
                      ? 'flex h-4 w-4 items-center justify-center rounded-full bg-pine text-white'
                      : 'h-4 w-4 rounded-full border-[1.5px] border-pine/50'
                  }
                >
                  {matches && <Check size={10} strokeWidth={2.5} />}
                </span>
                Passwords match
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={isLoading}
              disabled={!newPassword || !confirmPassword}
              icon={<Lock size={16} />}
              className="mt-2"
            >
              {isLoading ? 'Resetting password…' : 'Reset password'}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mx-auto mt-5 block rounded-md text-xs font-semibold text-pine hover:text-pine-dark"
          >
            Back to sign in
          </button>

          <div className="mt-8 flex items-start gap-3 rounded-[20px] border border-line bg-paper px-4 py-4">
            <Info size={18} className="mt-0.5 shrink-0 text-muted" />
            <div>
              <p className="text-[11.5px] font-semibold text-ink">Next: sign in with your new password.</p>
              <p className="mt-1 text-[10px] leading-relaxed text-muted">
                You’ll be taken to the sign-in page automatically.
              </p>
            </div>
          </div>
        </>
      )}
    </AuthLayout>
  )
}

export default ForgotPassword
