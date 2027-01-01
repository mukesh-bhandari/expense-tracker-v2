import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronLeft, Eye, EyeOff, LoaderCircle, X } from 'lucide-react'
import { avatarLetter, avatarTone, cn } from '../lib/format'

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <LoaderCircle className={cn('animate-spin', className)} aria-hidden="true" />
}

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'danger-soft' | 'lime'
type ButtonSize = 'md' | 'sm' | 'lg'

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-pine text-paper hover:bg-pine-dark shadow-[0_1px_2px_rgba(16,37,30,0.08)]',
  secondary: 'border border-line2 bg-paper text-ink hover:bg-cream',
  outline: 'border border-line2 bg-transparent text-pine hover:bg-pine-soft',
  ghost: 'bg-transparent text-ink2 hover:bg-black/[0.04]',
  danger: 'bg-danger text-paper hover:bg-[#961C13]',
  'danger-soft': 'border border-[#F0C4BD] bg-[#FFF7F5] text-danger hover:bg-danger-soft',
  lime: 'bg-lime text-ink hover:bg-[#cbe96f]',
}

const buttonSizes: Record<ButtonSize, string> = {
  md: 'h-12 px-5 text-[13.5px] rounded-[15px]',
  sm: 'h-10 px-4 text-xs rounded-[12px]',
  lg: 'h-[52px] px-6 text-sm rounded-[16px]',
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  fullWidth?: boolean
  icon?: ReactNode
  iconRight?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  icon,
  iconRight,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center gap-2 font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55',
        buttonVariants[variant],
        buttonSizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  )
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  variant?: 'soft' | 'outline' | 'ghost' | 'paper'
  size?: 'sm' | 'md'
}

export function IconButton({
  label,
  variant = 'soft',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: IconButtonProps) {
  const variants = {
    soft: 'bg-[#F0F2EE] text-ink2 hover:bg-[#E6EAE5]',
    outline: 'border border-line bg-paper text-ink2 hover:bg-cream',
    ghost: 'text-muted hover:bg-black/[0.05] hover:text-ink',
    paper: 'bg-paper text-ink shadow-[0_4px_16px_rgba(16,37,30,0.10)] hover:bg-cream',
  }
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2',
        size === 'md' ? 'h-10 w-10' : 'h-8 w-8',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  )
}

export function Badge({
  children,
  tone = 'mint',
  className,
}: {
  children: ReactNode
  tone?: 'mint' | 'lime' | 'amber' | 'danger' | 'neutral' | 'deep'
  className?: string
}) {
  const tones = {
    mint: 'bg-mint text-pine',
    lime: 'bg-lime text-ink',
    amber: 'bg-amber-soft text-amber',
    danger: 'bg-danger-soft text-danger',
    neutral: 'bg-[#F0F2EE] text-ink2',
    deep: 'bg-deep2 text-lime',
  }
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center justify-center rounded-full px-2.5 text-[10px] font-semibold leading-none',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

const avatarSizes = {
  xs: 'h-6 w-6 text-[9px]',
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-8 w-8 text-[11px]',
  lg: 'h-9 w-9 text-xs',
  xl: 'h-10 w-10 text-sm',
}

export function Avatar({
  name,
  size = 'md',
  className,
  ring = false,
}: {
  name: string
  size?: keyof typeof avatarSizes
  className?: string
  ring?: boolean
}) {
  return (
    <span
      title={name}
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-bold uppercase',
        avatarSizes[size],
        avatarTone(name),
        ring && 'ring-2 ring-paper',
        className,
      )}
    >
      {avatarLetter(name)}
    </span>
  )
}

export function AvatarStack({
  names,
  max = 4,
  total,
  size = 'sm',
}: {
  names: string[]
  max?: number
  total?: number
  size?: keyof typeof avatarSizes
}) {
  const shown = names.slice(0, max)
  const extra = (total ?? names.length) - shown.length
  if (!shown.length && !extra) return null
  return (
    <span className="inline-flex items-center -space-x-1.5">
      {shown.map((name, index) => (
        <Avatar key={`${name}-${index}`} name={name} size={size} ring />
      ))}
      {extra > 0 && (
        <span
          className={cn(
            'inline-flex select-none items-center justify-center rounded-full bg-[#F0F2EE] font-semibold text-muted ring-2 ring-paper',
            avatarSizes[size],
          )}
        >
          +{extra}
        </span>
      )}
    </span>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  icon?: ReactNode
  right?: ReactNode
  helper?: ReactNode
  error?: string
  hideLabel?: boolean
  fieldClassName?: string
}

export const Field = forwardRef<HTMLInputElement, FieldProps>(function Field(
  { label, icon, right, helper, error, hideLabel = false, fieldClassName, className, id, ...props },
  ref,
) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const describedBy = error ? `${inputId}-error` : helper ? `${inputId}-helper` : undefined
  return (
    <div className={cn('w-full', fieldClassName)}>
      <label
        htmlFor={inputId}
        className={cn('mb-1.5 block text-[11.5px] font-medium text-ink2', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'h-[52px] w-full rounded-[15px] border bg-paper px-4 text-[16px] text-ink transition placeholder:text-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25 disabled:cursor-not-allowed disabled:bg-[#F4F5F2] disabled:text-muted sm:text-[13.5px]',
            error ? 'border-danger' : 'border-line2',
            Boolean(icon) && 'pl-11',
            Boolean(right) && 'pr-11',
            className,
          )}
          {...props}
        />
        {right && (
          <span className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center">{right}</span>
        )}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-[11px] font-medium text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={`${inputId}-helper`} className="mt-1.5 text-[10.5px] text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  )
})

interface PasswordFieldProps extends Omit<FieldProps, 'type' | 'right'> {
  defaultVisible?: boolean
}

export function PasswordField({ defaultVisible = false, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(defaultVisible)
  return (
    <Field
      {...props}
      type={visible ? 'text' : 'password'}
      right={
        <button
          type="button"
          aria-label={visible ? `Hide ${props.label.toLowerCase()}` : `Show ${props.label.toLowerCase()}`}
          onClick={() => setVisible((v) => !v)}
          disabled={props.disabled}
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-black/[0.04] hover:text-ink disabled:opacity-50"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      }
    />
  )
}

interface SheetProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  dismissible?: boolean
}

const sheetSize = {
  sm: 'lg:max-w-[400px]',
  md: 'lg:max-w-[448px]',
  lg: 'lg:max-w-[540px]',
}

export function Sheet({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  size = 'md',
  dismissible = true,
}: SheetProps) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusTimer = window.setTimeout(() => {
      const dialog = dialogRef.current
      if (!dialog) return
      const preferred =
        dialog.querySelector<HTMLElement>('[data-autofocus]') ??
        dialog.querySelector<HTMLElement>(
          'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
        ) ??
        dialog.querySelector<HTMLElement>(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        )
      ;(preferred ?? dialog).focus({ preventScroll: true })
    }, 60)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (dismissible) {
          event.preventDefault()
          onClose()
        }
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null)
      if (!focusables.length) {
        event.preventDefault()
        dialog.focus()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      previouslyFocused?.focus?.({ preventScroll: true })
    }
  }, [open, dismissible, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        className="absolute inset-0 h-full w-full cursor-default bg-[#0A1812]/55 backdrop-blur-[1px] animate-[fadeIn_150ms_ease-out]"
        onClick={() => {
          if (dismissible) onClose()
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center lg:inset-0 lg:items-center lg:p-6">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          tabIndex={-1}
          className={cn(
            'pointer-events-auto relative flex max-h-[92dvh] w-full flex-col rounded-t-[28px] bg-paper shadow-[0_24px_60px_rgba(16,37,30,0.22)] outline-none animate-[sheetUp_220ms_cubic-bezier(0.22,1,0.36,1)] lg:max-h-[88vh] lg:rounded-[28px]',
            sheetSize[size],
          )}
        >
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-[#D3D9D2] lg:hidden" />
          {title && (
            <div className="flex shrink-0 items-start gap-3 px-6 pb-4 pt-4 lg:pt-6">
              {icon}
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="text-[20px] font-semibold leading-tight text-ink">
                  {title}
                </h2>
                {description && <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{description}</p>}
              </div>
              {dismissible && (
                <IconButton label="Close" variant="soft" size="md" onClick={onClose}>
                  <X size={16} />
                </IconButton>
              )}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div>
          {footer && (
            <div className="shrink-0 border-t border-line bg-paper px-6 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 lg:pb-5">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  hint,
  className,
  children,
}: {
  icon?: ReactNode
  title: string
  description: ReactNode
  action?: ReactNode
  hint?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <section className={cn('rounded-[26px] border border-line bg-paper px-6 py-8 text-center', className)}>
      {(icon || children) && (
        <div className="mb-5 flex justify-center">
          {children ?? (
            <div className="flex h-[108px] w-[108px] items-center justify-center rounded-full bg-mint text-pine">
              {icon}
            </div>
          )}
        </div>
      )}
      <h2 className="text-[23px] font-semibold leading-tight text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-[290px] text-[12.5px] leading-[1.55] text-muted">{description}</p>
      {action && <div className="mt-6 flex flex-col items-center gap-3">{action}</div>}
      {hint && <p className="mt-4 text-[10.5px] text-muted">{hint}</p>}
    </section>
  )
}

export function ErrorState({
  title,
  description,
  action,
  hint,
  compact = false,
}: {
  title: string
  description: ReactNode
  action?: ReactNode
  hint?: ReactNode
  compact?: boolean
}) {
  return (
    <section
      className={cn(
        'rounded-[26px] border border-line bg-paper px-6 text-center',
        compact ? 'py-7' : 'py-9',
      )}
    >
      <div className="mx-auto mb-4 flex h-[72px] w-[72px] items-center justify-center rounded-full bg-amber-soft text-amber">
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
          <path d="M17 5.5 30 28H4L17 5.5Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M17 13v6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="17" cy="23.2" r="1.4" fill="currentColor" />
        </svg>
      </div>
      <h2 className="text-[22px] font-semibold leading-tight text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-[290px] text-[12.5px] leading-[1.55] text-muted">{description}</p>
      {action && <div className="mt-6 flex flex-col items-center gap-3">{action}</div>}
      {hint && <p className="mt-4 text-[10.5px] text-muted">{hint}</p>}
    </section>
  )
}

export function InputSkeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-lg bg-[#E4EAE4]', className)} />
}

export function Stepper({
  active,
  labels = ['Email', 'Verify', 'Profile'],
}: {
  active: number
  labels?: string[]
}) {
  return (
    <div>
      <p className="eyebrow text-pine">Step {active} of {labels.length}</p>
      <div className="mt-2 grid grid-cols-3 gap-2.5">
        {labels.map((label, index) => (
          <div key={label}>
            <div
              className={cn(
                'h-[5px] rounded-full transition-colors',
                index < active ? 'bg-pine' : 'bg-line2',
              )}
            />
            <p
              className={cn(
                'mt-2 text-[10px]',
                index === active - 1 ? 'font-semibold text-pine' : 'text-muted',
              )}
            >
              {label}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

interface OtpInputProps {
  value: string[]
  onChange: (next: string[]) => void
  disabled?: boolean
  autoFocus?: boolean
}

export function OtpInput({ value, onChange, disabled = false, autoFocus = false }: OtpInputProps) {
  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  const setDigit = (index: number, digit: string) => {
    const next = [...value]
    next[index] = digit
    onChange(next)
  }

  return (
    <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit verification code">
      {value.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          value={digit}
          disabled={disabled}
          aria-label={`Digit ${index + 1}`}
          onChange={(event) => {
            const raw = event.target.value.replace(/\D/g, '')
            const nextDigit = raw.slice(-1)
            setDigit(index, nextDigit)
            if (nextDigit && index < 5) refs.current[index + 1]?.focus()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Backspace' && !value[index] && index > 0) refs.current[index - 1]?.focus()
            if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
            if (event.key === 'ArrowRight' && index < 5) refs.current[index + 1]?.focus()
          }}
          onPaste={(event) => {
            event.preventDefault()
            const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
            if (!pasted) return
            const next = [...value]
            for (let i = 0; i < 6; i++) next[i] = pasted[i] ?? ''
            onChange(next)
            refs.current[Math.min(pasted.length, 5)]?.focus()
          }}
          className={cn(
            'h-[58px] w-full rounded-[15px] border bg-paper text-center text-[23px] font-medium text-ink transition focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25 disabled:opacity-60',
            digit ? 'border-pine' : 'border-line2',
          )}
        />
      ))}
    </div>
  )
}

const brandSizes = {
  sm: { box: 'h-7 w-7 rounded-[9px]', dot: 'h-[10px] w-[10px]' },
  md: { box: 'h-8 w-8 rounded-[10px]', dot: 'h-[11px] w-[11px]' },
  lg: { box: 'h-9 w-9 rounded-[11px]', dot: 'h-[13px] w-[13px]' },
}

export function Brand({
  size = 'md',
  showName = true,
  light = false,
  className,
}: {
  size?: keyof typeof brandSizes
  showName?: boolean
  light?: boolean
  className?: string
}) {
  const s = brandSizes[size]
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-pine',
          s.box,
          light && 'border border-white/15',
        )}
      >
        <span className={cn('absolute left-[20%] top-[22%] rounded-full bg-white', s.dot)} />
        <span
          className={cn(
            'absolute bottom-[20%] right-[20%] rounded-full bg-lime ring-2 ring-pine',
            s.dot,
          )}
        />
      </span>
      {showName && (
        <span className={cn('text-[14px] font-extrabold tracking-[-0.02em]', light ? 'text-paper' : 'text-ink')}>
          ExpenseTracker
        </span>
      )}
    </span>
  )
}

export function AuthLayout({
  children,
  topRight,
}: {
  children: ReactNode
  topRight?: ReactNode
}) {
  return (
    <div className="min-h-dvh bg-[#F8F7F2]">
      <div className="mx-auto flex min-h-dvh max-w-[1440px]">
        <aside className="relative m-5 hidden w-[44%] max-w-[580px] flex-col justify-between overflow-hidden rounded-[36px] bg-deep p-10 text-paper lg:flex">
          <div className="absolute -right-20 top-24 h-64 w-64 rounded-full bg-lime-soft/90" aria-hidden="true" />
          <div className="absolute -bottom-16 left-10 h-56 w-56 rounded-full bg-pine/60 blur-2xl" aria-hidden="true" />
          <Brand size="lg" light className="relative z-10" />
          <div className="relative z-10">
            <p className="eyebrow text-mint2">Shared expenses, minus the friction</p>
            <h1 className="mt-4 text-[46px] font-semibold leading-[1.06] tracking-[-0.03em]">
              Share expenses.
              <br />
              Skip the awkward
              <br />
              <span className="text-lime">math.</span>
            </h1>
            <p className="mt-5 max-w-[380px] text-[14px] leading-relaxed text-mint2">
              Split rent, trips and everyday bills with the people you share them with — without the spreadsheet.
            </p>
            <div className="mt-8 space-y-3">
              {['Equal or custom splits', 'NPR & Bikram Sambat dates', 'Invite-only rooms'].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-[12.5px] text-mint2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 rounded-[22px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur">
            <p className="eyebrow text-lime">One account, every room</p>
            <p className="mt-2 text-[13px] leading-relaxed text-white/85">
              Trips, rent, team lunches — keep each group’s balance in one calm place.
            </p>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col px-5 py-6 sm:px-8 lg:px-16 lg:py-10">
          <div className="flex min-h-[40px] items-center justify-between lg:justify-end">
            <div className="lg:hidden">
              <Brand />
            </div>
            {topRight}
          </div>
          <div className="mx-auto flex w-full max-w-[430px] flex-1 flex-col justify-center py-7 lg:py-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export function AuthBackButton({ onClick }: { onClick: () => void }) {
  return (
    <IconButton label="Go back" variant="outline" onClick={onClick}>
      <ChevronLeft size={16} />
    </IconButton>
  )
}
