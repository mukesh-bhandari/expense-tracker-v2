import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Plus, Receipt, Sparkles, Users } from 'lucide-react'
import { getMyRooms } from '../../api/rooms'
import type { Room } from '../../types'
import { useAuth } from '../../hooks/useAuth'
import { cn, roomAbbr } from '../../lib/format'
import { Avatar, Brand, Button, IconButton } from '../ui'
import { CreateRoomSheet } from '../rooms/RoomSheets'

export function AppShell({
  children,
  activeRoomId,
  rooms: roomsProp,
  roomsLoading = false,
  roomsError = false,
  onNewRoom,
}: {
  children: ReactNode
  activeRoomId?: number
  rooms?: Room[]
  roomsLoading?: boolean
  roomsError?: boolean
  onNewRoom?: () => void
}) {
  const { user, logout } = useAuth()
  const [internalRooms, setInternalRooms] = useState<Room[]>([])
  const [internalLoading, setInternalLoading] = useState(roomsProp === undefined)
  const [internalError, setInternalError] = useState(false)
  const [showCreate, setShowCreate] = useState(false)

  const controlled = roomsProp !== undefined
  const rooms = controlled ? roomsProp : internalRooms

  useEffect(() => {
    if (controlled) return
    let alive = true
    setInternalLoading(true)
    setInternalError(false)
    getMyRooms()
      .then((data) => {
        if (alive) setInternalRooms(data)
      })
      .catch(() => {
        if (alive) setInternalError(true)
      })
      .finally(() => {
        if (alive) setInternalLoading(false)
      })
    return () => {
      alive = false
    }
  }, [controlled])

  const handleNewRoom = () => {
    if (onNewRoom) onNewRoom()
    else setShowCreate(true)
  }

  return (
    <div className="min-h-dvh bg-canvas lg:p-3">
      <div className="mx-auto flex max-w-[1440px]">
        <aside className="sticky top-3 hidden h-[calc(100dvh-24px)] w-[248px] shrink-0 flex-col rounded-[28px] border border-line bg-cream p-5 lg:flex">
          <Brand size="lg" className="px-1" />
          <Button
            fullWidth
            icon={<Plus size={15} />}
            className="mt-6 justify-start"
            onClick={handleNewRoom}
          >
            New room
          </Button>

          <p className="eyebrow mt-7 px-1 text-muted">Your rooms</p>
          <div className="mt-3 min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {((!controlled && internalLoading) || (controlled && roomsLoading)) &&
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-[12px] bg-[#EEF1EC]" />
              ))}
            {((!controlled && internalError && !internalLoading) || (controlled && roomsError && !roomsLoading)) && (
              <p className="rounded-[12px] bg-[#F7F8F5] px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                Room list unavailable. Open Rooms to retry.
              </p>
            )}
            {rooms.map((room) => {
              const active = activeRoomId !== undefined && Number(room.room_id) === activeRoomId
              return (
                <Link
                  key={room.room_id}
                  to={`/${room.room_id}/expenses`}
                  className={cn(
                    'flex h-10 items-center gap-2 rounded-[12px] px-2 text-[12px] transition-colors',
                    active ? 'bg-pine-soft font-semibold text-pine' : 'text-ink2 hover:bg-[#F1F3EF]',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-[8px] text-[8.5px] font-bold',
                      active ? 'bg-pine text-lime' : 'bg-[#F0F2EE] text-pine',
                    )}
                  >
                    {roomAbbr(room.room_name)}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{room.room_name}</span>
                  <span className={cn('text-[10px]', active ? 'text-pine' : 'text-faint')}>
                    {room.member_count}
                  </span>
                </Link>
              )
            })}
            {controlled && rooms.length === 0 && !roomsLoading && !roomsError && (
              <p className="rounded-[12px] bg-[#F7F8F5] px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                No rooms yet. Create one to get started.
              </p>
            )}
          </div>

          <div className="mt-4 rounded-[18px] border border-[#D5EADD] bg-[#F1F8F3] p-3.5">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-pine-soft text-pine">
                <Sparkles size={14} />
              </span>
              <p className="text-[11.5px] font-semibold text-ink">A room per tab.</p>
            </div>
            <p className="mt-2 text-[10.5px] leading-[1.45] text-muted">
              Trips, rent, lunches — keep each group’s balance separate.
            </p>
          </div>

          <div className="mt-4 flex items-center gap-2.5 rounded-[16px] border border-line bg-paper p-2.5">
            <Avatar name={user?.username || 'You'} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11.5px] font-semibold text-ink">{user?.username || 'Member'}</p>
              <p className="truncate text-[9.5px] text-faint">{user?.email || 'Signed in'}</p>
            </div>
            <IconButton label="Log out" variant="ghost" size="sm" onClick={() => void logout()}>
              <LogOut size={14} />
            </IconButton>
          </div>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {!controlled && showCreate && (
        <CreateRoomSheet
          onClose={() => setShowCreate(false)}
          onCreated={(room) => setInternalRooms((prev) => [...prev, room])}
        />
      )}
    </div>
  )
}

export function RoomDock({
  activeTab,
  openCount,
  onTab,
  onAdd,
}: {
  activeTab: 'expenses' | 'balances'
  openCount: number
  onTab: (tab: 'expenses' | 'balances') => void
  onAdd: () => void
}) {
  return (
    <nav
      aria-label="Room navigation"
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(10px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <div className="relative mx-auto h-[64px] w-full max-w-[358px] rounded-full border border-line bg-paper shadow-[0_12px_34px_rgba(16,37,30,0.12)]">
        <button
          type="button"
          aria-current={activeTab === 'expenses' ? 'page' : undefined}
          onClick={() => onTab('expenses')}
          className={cn(
            'absolute left-8 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9.5px] font-semibold transition-colors',
            activeTab === 'expenses' ? 'text-pine' : 'text-muted',
          )}
        >
          <span
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-[10px]',
              activeTab === 'expenses' && 'bg-pine-soft',
            )}
          >
            <Receipt size={15} />
          </span>
          Expenses
        </button>

        <button
          type="button"
          aria-current={activeTab === 'balances' ? 'page' : undefined}
          onClick={() => onTab('balances')}
          className={cn(
            'absolute right-8 top-1/2 flex -translate-y-1/2 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[9.5px] font-semibold transition-colors',
            activeTab === 'balances' ? 'text-pine' : 'text-muted',
          )}
        >
          <span
            className={cn(
              'relative flex h-7 w-7 items-center justify-center rounded-[10px]',
              activeTab === 'balances' && 'bg-pine-soft',
            )}
          >
            <Users size={15} />
            {openCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-soft px-1 text-[8.5px] font-bold text-amber">
                {openCount}
              </span>
            )}
          </span>
          Balances
        </button>

        <button
          type="button"
          aria-label="Add expense"
          onClick={onAdd}
          className="absolute left-1/2 top-[-22px] flex h-[54px] w-[54px] -translate-x-1/2 items-center justify-center rounded-full bg-pine text-white shadow-[0_10px_24px_rgba(15,107,82,0.32)] transition hover:bg-pine-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2"
        >
          <Plus size={22} strokeWidth={2.3} />
        </button>
        <span className="pointer-events-none absolute left-1/2 top-[35px] -translate-x-1/2 text-[8.5px] font-semibold text-pine">
          Add expense
        </span>
      </div>
    </nav>
  )
}
