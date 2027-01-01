import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight, Check, CircleAlert, CircleCheck, LogOut, TriangleAlert, Users } from 'lucide-react'
import { toast } from 'sonner'
import { acceptInvite, verifyToken } from '../../api/invite'
import { useAuth } from '../../hooks/useAuth'
import { Avatar, Brand, Button, Spinner } from '../../components/ui'
import { cn } from '../../lib/format'

type Status =
  | 'loading'
  | 'verifying'
  | 'accepting'
  | 'accepted'
  | 'error'
  | 'wrong-account'
  | 'already-accepted'

function InviteShell({ children, userName }: { children: ReactNode; userName?: string }) {
  return (
    <div className="min-h-dvh bg-[#F8F7F2]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[460px] flex-col px-5 py-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <Brand />
          {userName && <Avatar name={userName} size="lg" />}
        </div>
        <div className="flex flex-1 flex-col justify-center py-8">{children}</div>
        <p className="text-center text-[10px] leading-relaxed text-muted">
          Invite links are tied to the email they were sent to.
        </p>
      </div>
    </div>
  )
}

function RoomChip() {
  return (
    <div className="flex items-center gap-3 rounded-[16px] border border-line bg-[#F7F8F5] p-3 text-left">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-pine text-lime">
        <Users size={17} />
      </span>
      <span className="min-w-0">
        <span className="block text-[12.5px] font-semibold text-ink">Your new room</span>
        <span className="mt-0.5 block text-[10px] text-muted">Expenses, splits and balances</span>
      </span>
    </div>
  )
}

function InviteCard({
  tone,
  pill,
  icon,
  title,
  children,
}: {
  tone: 'mint' | 'amber' | 'danger' | 'paid'
  pill: string
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  const pillStyles = {
    mint: 'bg-mint text-pine',
    amber: 'bg-amber-soft text-amber',
    danger: 'bg-danger-soft text-danger',
    paid: 'bg-mint text-pine',
  }[tone]
  const iconStyles = {
    mint: 'bg-mint text-pine',
    amber: 'bg-amber-soft text-amber',
    danger: 'bg-danger-soft text-danger',
    paid: 'bg-paid text-paper',
  }[tone]
  return (
    <section className="rounded-[28px] border border-line bg-paper px-5 pb-6 pt-5 text-center shadow-[0_12px_36px_rgba(16,37,30,0.05)]">
      <span className={cn('inline-flex h-[26px] items-center rounded-full px-3.5 text-[9.5px] font-bold uppercase tracking-[0.06em]', pillStyles)}>
        {pill}
      </span>
      <div className={cn('mx-auto mt-4 flex h-[76px] w-[76px] items-center justify-center rounded-full', iconStyles)}>
        {icon}
      </div>
      <h1 className="mx-auto mt-4 max-w-[300px] text-[24px] font-semibold leading-[1.15] tracking-[-0.025em] text-ink">
        {title}
      </h1>
      <div className="mx-auto mt-3 max-w-[300px] text-[12.5px] leading-[1.55] text-muted">{children}</div>
    </section>
  )
}

function InviteAccept() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { isAuthenticated, user, logout } = useAuth()
  const [status, setStatus] = useState<Status>('loading')
  const [error, setError] = useState('')
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const token = searchParams.get('token')
  const email = searchParams.get('email')
  const inviteRoomId = searchParams.get('roomId')

  const verifyAndAcceptInvite = useCallback(async () => {
    if (!token || !email) {
      setStatus('error')
      setError('Missing token or email in invite link')
      return
    }
    try {
      setStatus('verifying')
      const verifyData = await verifyToken({
        token,
        email,
        roomId: inviteRoomId ?? undefined,
      })
      setStatus('accepting')
      await acceptInvite({ token, email, roomId: verifyData.roomId })
      setStatus('accepted')
      toast.success('Invite accepted! Redirecting...')
      redirectTimerRef.current = setTimeout(() => {
        navigate(`/${verifyData.roomId}/expenses`)
      }, 2000)
    } catch (err) {
      console.error('Error during invite acceptance:', err)
      if (err instanceof Error && err.message === 'Invite already accepted') {
        setStatus('already-accepted')
        return
      }
      const msg = err instanceof Error ? err.message : 'Network error. Please try again.'
      setStatus('error')
      setError(msg)
      toast.error(msg)
    }
  }, [token, email, inviteRoomId, navigate])

  useEffect(() => {
    if (isAuthenticated === null) return
    if (isAuthenticated === false) {
      const redirectUrl = `/invite/accept?token=${encodeURIComponent(token ?? '')}&email=${encodeURIComponent(email ?? '')}${inviteRoomId ? `&roomId=${inviteRoomId}` : ''}`
      const params = new URLSearchParams({
        redirect: redirectUrl,
        skipVerification: 'true',
      })
      if (email) params.set('email', email)
      navigate(`/signup?${params.toString()}`)
      return
    }
    if (isAuthenticated && user && !user.email) {
      const redirectUrl = `/invite/accept?token=${encodeURIComponent(token ?? '')}&email=${encodeURIComponent(email ?? '')}${inviteRoomId ? `&roomId=${inviteRoomId}` : ''}`
      const params = new URLSearchParams({
        redirect: redirectUrl,
        skipVerification: 'true',
      })
      if (email) params.set('email', email)
      navigate(`/signup?${params.toString()}`)
      return
    }
    if (user && user.email && email && user.email !== email) {
      setStatus('wrong-account')
      return
    }
    void verifyAndAcceptInvite()
  }, [isAuthenticated, user, token, email, inviteRoomId, navigate, verifyAndAcceptInvite])

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current)
    }
  }, [])

  if (isAuthenticated === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F8F7F2]">
        <div className="text-center">
          <Spinner className="mx-auto h-8 w-8 text-pine" />
          <p className="mt-3 text-xs text-muted">Checking your session…</p>
        </div>
      </div>
    )
  }

  return (
    <InviteShell userName={user?.username}>
      {status === 'loading' && (
        <InviteCard
          tone="mint"
          pill="ROOM INVITE"
          icon={<Spinner className="h-7 w-7 text-pine" />}
          title="Processing invite"
        >
          <p>Please wait while we check your invite link.</p>
        </InviteCard>
      )}

      {status === 'verifying' && (
        <InviteCard
          tone="mint"
          pill="JOINING ROOM"
          icon={<Spinner className="h-7 w-7 text-pine" />}
          title="Verifying your invite"
        >
          <p>Checking your invite link and your account.</p>
        </InviteCard>
      )}

      {status === 'accepting' && (
        <InviteCard
          tone="mint"
          pill="JOINING ROOM"
          icon={<Spinner className="h-7 w-7 text-pine" />}
          title="Joining your room"
        >
          <p className="mb-4">Checking your invite and adding you to the room.</p>
          <RoomChip />
          <div className="mt-4 text-left">
            <p className="mb-2 text-center text-[10.5px] text-muted">Adding you as a member…</p>
            <div className="h-1.5 overflow-hidden rounded-full bg-[#E3EEE8]">
              <div className="h-full w-3/5 rounded-full bg-pine" />
            </div>
            <p className="mt-2 text-center text-[10px] text-muted">This usually takes a second.</p>
          </div>
        </InviteCard>
      )}

      {status === 'accepted' && (
        <InviteCard
          tone="paid"
          pill="YOU'RE IN"
          icon={<Check size={36} strokeWidth={2.6} />}
          title="Invite accepted."
        >
          <p className="mb-4">You’re now a member of the room. Taking you there…</p>
          <RoomChip />
          <div className="mt-4 flex h-12 items-center justify-center gap-2 rounded-[15px] border border-[#CFE7DB] bg-pine-soft text-[12.5px] font-semibold text-pine">
            Opening room…
            <ArrowRight size={16} />
          </div>
          <p className="mt-3 text-[10px] text-muted">Redirecting automatically in 2 seconds.</p>
        </InviteCard>
      )}

      {status === 'wrong-account' && (
        <InviteCard
          tone="amber"
          pill="WRONG ACCOUNT"
          icon={<TriangleAlert size={34} />}
          title="This invite is for someone else."
        >
          <p>
            It was sent to <span className="font-semibold text-ink2">{email}</span>, but you’re signed in as{' '}
            <span className="font-semibold text-ink2">{user?.username}</span>.
          </p>
          <div className="mt-4 flex items-center gap-2.5 rounded-[16px] border border-line bg-[#F7F8F5] p-3 text-left">
            <Avatar name={user?.username || 'You'} size="md" />
            <div className="min-w-0">
              <p className="truncate text-[11.5px] font-semibold text-ink">Signed in as {user?.username}</p>
              <p className="mt-0.5 truncate text-[10px] text-muted">{user?.email}</p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            <Button fullWidth icon={<LogOut size={15} />} onClick={() => void logout()}>
              Log out & switch account
            </Button>
            <Button fullWidth variant="secondary" onClick={() => navigate('/rooms')}>
              Back to rooms
            </Button>
          </div>
          <p className="mt-3 text-[10px] text-muted">Only {email} can accept this invite.</p>
        </InviteCard>
      )}

      {status === 'already-accepted' && (
        <InviteCard
          tone="mint"
          pill="ALREADY JOINED"
          icon={<CircleCheck size={36} />}
          title="You’re already in this room."
        >
          <p className="mb-4">You accepted this invite earlier, so there’s nothing else to do.</p>
          <RoomChip />
          <Button fullWidth className="mt-5" onClick={() => navigate('/rooms')}>
            Go to rooms
          </Button>
          <p className="mt-3 text-[10px] text-muted">You can close this tab.</p>
        </InviteCard>
      )}

      {status === 'error' && (
        <InviteCard
          tone="danger"
          pill="INVITE PROBLEM"
          icon={<CircleAlert size={36} />}
          title="This invite link didn’t work."
        >
          <p>
            The link may have expired, or it was already used. Ask the room owner for a new invite.
          </p>
          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-[13px] border border-line bg-[#F7F8F5] px-3.5 py-3 text-left text-[10.5px] text-muted">
              <CircleAlert size={15} className="shrink-0 text-danger" />
              <span className="min-w-0 break-words">{error}</span>
            </div>
          )}
          <Button fullWidth className="mt-5" onClick={() => navigate('/rooms')}>
            Back to rooms
          </Button>
          <p className="mt-3 text-[10px] text-muted">Nothing was changed in any room.</p>
        </InviteCard>
      )}
    </InviteShell>
  )
}

export default InviteAccept
