import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, RefreshCw, ShieldCheck, Users } from 'lucide-react'
import { getMyRooms } from '../../api/rooms'
import type { Room } from '../../types'
import { useAuth } from '../../hooks/useAuth'
import { AppShell } from '../../components/layout/AppShell'
import { CreateRoomSheet, InviteMemberSheet, RoomCard } from '../../components/rooms/RoomSheets'
import { Avatar, Brand, Button, EmptyState, ErrorState } from '../../components/ui'

type LoadStatus = 'loading' | 'success' | 'error'

function EmptyRoomsIllustration() {
  return (
    <div className="relative h-[108px] w-[108px]" aria-hidden="true">
      <span className="absolute inset-0 rounded-full bg-mint" />
      <span className="absolute left-1/2 top-1/2 flex h-[60px] w-[60px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#CFE7DB] bg-paper text-pine">
        <Users size={28} />
      </span>
      <span className="absolute right-0 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-lime text-ink">
        <Plus size={13} strokeWidth={2.4} />
      </span>
      <span className="absolute bottom-1 left-0 h-3 w-3 rounded-full bg-lime-soft" />
      <span className="absolute bottom-2 right-2 h-2 w-2 rounded-full bg-mint2" />
    </div>
  )
}

function RoomsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="animate-pulse space-y-3">
        <div className="h-3 w-[250px] rounded-md bg-[#E4EAE4]" />
        <div className="h-3 w-[190px] rounded-md bg-[#E4EAE4]" />
        <div className="mt-5 h-[50px] w-full rounded-[16px] bg-[#E3EAE5]" />
        <div className="flex items-center justify-between pt-2">
          <div className="h-3 w-[90px] rounded-md bg-[#E4EAE4]" />
          <div className="h-2.5 w-[44px] rounded-md bg-[#E8ECE8]" />
        </div>
      </div>
      <div className="mt-3 space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-[20px] border border-line bg-paper p-4"
          >
            <div className="flex items-start gap-3">
              <div className="h-[42px] w-[42px] rounded-[13px] bg-[#EDF0EC]" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 w-[138px] rounded-md bg-[#E6EBE6]" />
                <div className="h-2.5 w-[82px] rounded-md bg-[#EBEEEA]" />
              </div>
              <div className="h-8 w-8 rounded-full bg-[#F1F3F0]" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
              <div className="flex gap-1.5">
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className="h-7 w-7 rounded-full bg-[#E8EDE8]" />
                ))}
              </div>
              <div className="h-8 w-[78px] rounded-[11px] bg-[#EFF2EE]" />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-mint2 border-t-pine" />
        Loading your rooms…
      </p>
    </div>
  )
}

function WelcomePage() {
  const [rooms, setRooms] = useState<Room[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [inviteTarget, setInviteTarget] = useState<Room | null>(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  const loadRooms = useCallback(async () => {
    setStatus('loading')
    try {
      const data = await getMyRooms()
      setRooms(data)
      setStatus('success')
    } catch (error) {
      console.error('Error fetching rooms:', error)
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    void loadRooms()
  }, [loadRooms])

  const openRoom = (roomId: number) => navigate(`/${roomId}/expenses`)

  return (
    <>
      <AppShell
        rooms={rooms}
        roomsLoading={status === 'loading'}
        roomsError={status === 'error'}
        onNewRoom={() => setShowCreateDialog(true)}
      >
        <div className="mx-auto w-full max-w-[460px] px-5 pb-16 pt-5 sm:px-6 lg:max-w-none lg:px-12 lg:py-8">
          <div className="flex items-center justify-between lg:hidden">
            <Brand />
            <div className="relative">
              <Avatar name={user?.username || 'You'} size="lg" />
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-paid" />
            </div>
          </div>

          <div className="mt-6 lg:mt-0">
            <p className="hidden text-[11px] text-muted lg:block">Workspace / Rooms</p>
            <p className="mt-0.5 text-[12.5px] text-muted lg:mt-3">
              Good afternoon, {user?.username || 'there'}
            </p>
            <h1 className="mt-1.5 text-[30px] font-semibold leading-tight tracking-[-0.03em] text-ink lg:text-[36px]">
              Your rooms
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-muted lg:mt-2.5 lg:text-[13.5px]">
              Pick up where you left off, or start something new.
            </p>
          </div>

          {status === 'loading' && (
            <div className="mt-5">
              <RoomsSkeleton />
            </div>
          )}

          {status === 'error' && (
            <div className="mt-5">
              <ErrorState
                title="We couldn’t load your rooms."
                description="Check your connection and try again. Nothing has been changed."
                action={
                  <Button onClick={() => void loadRooms()} icon={<RefreshCw size={15} />}>
                    Try again
                  </Button>
                }
                hint="Your data is safe — nothing was changed."
              />
              <div className="mt-4 flex items-center gap-3 rounded-[18px] border border-dashed border-line2 px-4 py-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-mint text-pine">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <p className="text-[11.5px] font-semibold text-ink">Still stuck?</p>
                  <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                    Check your connection, then tap Try again.
                  </p>
                </div>
              </div>
            </div>
          )}

          {status === 'success' && rooms.length === 0 && (
            <div className="mt-5 lg:mx-auto lg:max-w-[560px]">
              <EmptyState
                title="No rooms yet."
                description="Create a room for a trip, your flat or a team — then invite the people you split with."
                action={
                  <Button icon={<Plus size={16} />} onClick={() => setShowCreateDialog(true)}>
                    Create your first room
                  </Button>
                }
                hint="It takes less than a minute."
              >
                <EmptyRoomsIllustration />
              </EmptyState>
              <p className="mt-5 flex items-center justify-center gap-2 text-[10px] text-muted">
                <ShieldCheck size={14} />
                Invite-only rooms keep every tab private.
              </p>
            </div>
          )}

          {status === 'success' && rooms.length > 0 && (
            <>
              <Button
                fullWidth
                icon={<Plus size={16} />}
                className="mt-5 lg:hidden"
                onClick={() => setShowCreateDialog(true)}
              >
                New room
              </Button>

              <div className="mt-7 flex items-center justify-between">
                <h2 className="text-[13px] font-semibold text-ink lg:text-[19px]">All rooms</h2>
                <span className="text-[10.5px] text-muted lg:text-xs">
                  {rooms.length} room{rooms.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:gap-5">
                {rooms.map((room) => (
                  <RoomCard
                    key={room.room_id}
                    room={room}
                    onOpen={() => openRoom(room.room_id)}
                    onInvite={() => setInviteTarget(room)}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setShowCreateDialog(true)}
                  className="hidden items-center gap-4 rounded-[24px] border-[1.5px] border-dashed border-line2 p-6 text-left transition hover:border-pine hover:bg-paper lg:flex"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-pine-soft text-pine">
                    <Plus size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold text-ink">Start a new room</span>
                    <span className="mt-1 block text-[11.5px] text-muted">
                      Invite your people and split the first expense.
                    </span>
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-paper text-ink2">
                    →
                  </span>
                </button>
              </div>
            </>
          )}
        </div>
      </AppShell>

      {showCreateDialog && (
        <CreateRoomSheet
          onClose={() => setShowCreateDialog(false)}
          onCreated={(room) => setRooms((prev) => [...prev, room])}
        />
      )}

      {inviteTarget && (
        <InviteMemberSheet
          roomId={Number(inviteTarget.room_id)}
          roomName={inviteTarget.room_name}
          onClose={() => setInviteTarget(null)}
        />
      )}
    </>
  )
}

export default WelcomePage
