import { useEffect, useState, type FormEvent } from 'react'
import { ChevronRight, Mail, User, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { createRoom, getRoomMembers } from '../../api/rooms'
import { useAuth } from '../../hooks/useAuth'
import { sendInvite } from '../../api/invite'
import type { Member, Room } from '../../types'
import { cn, roomAbbr } from '../../lib/format'
import { Avatar, Button, Field, Sheet } from '../ui'

const tileTones = [
  'bg-pine text-lime',
  'bg-mint text-pine',
  'bg-lime-soft text-[#4B6415]',
]

export function RoomCard({
  room,
  onOpen,
  onInvite,
}: {
  room: Room
  onOpen: () => void
  onInvite: () => void
}) {
  const tone = tileTones[Math.abs(Number(room.room_id)) % tileTones.length]
  const count = Number(room.member_count) || 0
  const circles = Math.min(Math.max(count, 1), 4)
  const extras = Math.max(count - circles, 0)
  return (
    <article className="rounded-[24px] border border-line bg-paper p-4 transition-shadow hover:shadow-[0_12px_32px_rgba(16,37,30,0.07)] lg:p-5">
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={onOpen}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[13px] text-xs font-bold lg:h-[50px] lg:w-[50px] lg:rounded-[15px] lg:text-sm',
              tone,
            )}
          >
            {roomAbbr(room.room_name)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[15px] font-semibold text-ink lg:text-[19px]">
              {room.room_name}
            </span>
            <span className="mt-0.5 block text-[11px] text-muted lg:text-xs">
              {count} member{count === 1 ? '' : 's'}
            </span>
          </span>
        </button>
        <button
          type="button"
          aria-label={`Open ${room.room_name}`}
          onClick={onOpen}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F2EE] text-ink2 transition hover:bg-pine-soft hover:text-pine lg:h-9 lg:w-9"
        >
          <ChevronRight size={15} />
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 lg:mt-5 lg:pt-4">
        <div className="flex items-center -space-x-1.5" aria-hidden="true">
          {Array.from({ length: circles }).map((_, index) => (
            <span
              key={index}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full ring-2 ring-paper',
                ['bg-mint text-pine', 'bg-peach text-[#8A4A1E]', 'bg-sky text-[#31527D]', 'bg-lilac text-[#6D3F7D]'][index % 4],
              )}
            >
              <User size={12} />
            </span>
          ))}
          {extras > 0 && (
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F0F2EE] text-[9.5px] font-semibold text-muted ring-2 ring-paper">
              +{extras}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="secondary" icon={<UserPlus size={14} />} onClick={onInvite}>
            Invite
          </Button>
          <span className="hidden lg:inline-flex">
            <Button size="sm" variant="primary" onClick={onOpen}>
              Open room
            </Button>
          </span>
        </div>
      </div>
    </article>
  )
}

export function CreateRoomSheet({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated: (room: Room) => void
}) {
  const [name, setName] = useState('')
  const [creating, setCreating] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (creating) return
    if (!name.trim()) {
      toast.error('Room name cannot be empty')
      return
    }
    setCreating(true)
    try {
      const data = await createRoom(name)
      toast.success('Room created successfully!')
      onCreated(data.data)
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Network error. Please try again.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      size="sm"
      dismissible={!creating}
      title="New room"
      description="Name the trip, flat or team you’re splitting with."
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onClose} disabled={creating}>
            Cancel
          </Button>
          <Button type="submit" form="create-room-form" loading={creating}>
            {creating ? 'Creating…' : 'Create room'}
          </Button>
        </div>
      }
    >
      <form id="create-room-form" onSubmit={handleSubmit} className="space-y-4 pt-1">
        <Field
          label="Room name"
          placeholder="e.g. Trip to Pokhara"
          value={name}
          onChange={(event) => setName(event.target.value)}
          disabled={creating}
          helper="You can invite people after the room exists."
          autoFocus
          maxLength={80}
        />
        <div className="flex items-center gap-2 rounded-[14px] bg-pine-soft px-3.5 py-3 text-[11px] leading-relaxed text-pine">
          <Users size={15} className="shrink-0" />
          Every room keeps its own expenses, splits and balances.
        </div>
      </form>
    </Sheet>
  )
}

export function InviteMemberSheet({
  roomId,
  roomName,
  onClose,
}: {
  roomId: number
  roomName: string
  onClose: () => void
}) {
  const { user } = useAuth()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [members, setMembers] = useState<Member[]>([])
  const [loadingMembers, setLoadingMembers] = useState(true)
  const [membersError, setMembersError] = useState(false)

  useEffect(() => {
    let alive = true
    setLoadingMembers(true)
    setMembersError(false)
    getRoomMembers(String(roomId))
      .then((data) => {
        if (alive) setMembers(data)
      })
      .catch(() => {
        if (alive) setMembersError(true)
      })
      .finally(() => {
        if (alive) setLoadingMembers(false)
      })
    return () => {
      alive = false
    }
  }, [roomId])

  const handleInvite = async () => {
    if (sending) return
    if (!email.trim()) {
      toast.error('Email cannot be empty')
      return
    }
    setSending(true)
    try {
      await sendInvite({ email: email.trim(), roomId })
      toast.success(`Invitation sent to ${email.trim()}`)
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Network error. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const subtitle = loadingMembers
    ? 'Loading room members…'
    : membersError
      ? 'Invite a member to this room'
      : `${members.length} member${members.length === 1 ? '' : 's'} in this room`

  return (
    <Sheet
      open
      onClose={onClose}
      size="md"
      dismissible={!sending}
      title={`Invite to ${roomName}`}
      description={subtitle}
      footer={
        <Button fullWidth size="lg" loading={sending} icon={<Mail size={16} />} onClick={handleInvite}>
          {sending ? 'Sending…' : 'Send invite'}
        </Button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {loadingMembers &&
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-[38px] animate-pulse rounded-[11px] bg-[#F0F2EE]" />
            ))}
          {!loadingMembers &&
            !membersError &&
            members.map((member) => (
              <div
                key={member.id}
                className="flex h-[38px] items-center gap-2 rounded-[11px] border border-line bg-[#F7F8F5] px-2"
              >
                <Avatar name={member.username} size="xs" />
                <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-ink2">
                  {member.username}
                </span>
                {member.id === user?.id && <span className="text-[9px] text-muted">You</span>}
              </div>
            ))}
          {!loadingMembers && membersError && (
            <p className="col-span-2 rounded-[12px] bg-[#F7F8F5] px-3 py-2.5 text-[11px] text-muted">
              Member list is unavailable right now. You can still send an invite.
            </p>
          )}
        </div>

        <div className="h-px bg-line" />

        <Field
          label="Email address"
          type="email"
          placeholder="name@gmail.com"
          icon={<Mail size={16} />}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void handleInvite()
            }
          }}
          disabled={sending}
          helper="They’ll get a secure link to join this room. Only this email address can accept it."
          autoFocus
        />
      </div>
    </Sheet>
  )
}
