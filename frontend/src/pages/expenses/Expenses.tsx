import { useCallback, useEffect, useMemo, useState } from 'react'
import { useBlocker, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Receipt, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { deleteExpense, getExpenses, saveExpenseStates } from '../../api/expenses'
import { getMyRooms, getRoomMembers } from '../../api/rooms'
import { getSettlements, summarizeRoom } from '../../lib/expenseSelectors'
import { cn, parseAmount } from '../../lib/format'
import { useAuth } from '../../hooks/useAuth'
import { AppShell, RoomDock } from '../../components/layout/AppShell'
import { InviteMemberSheet } from '../../components/rooms/RoomSheets'
import {
  BalancesTab,
  ExpenseCard,
  PinnedBalancesCard,
  RoomHeader,
  RoomSummaryCard,
  RoomTabs,
  UnsavedSaveBar,
} from '../../components/expenses/ExpenseParts'
import {
  AddExpenseSheet,
  ConfirmDeleteSheet,
  EditSplitSheet,
  ExpenseMenuSheet,
  UnsavedChangesSheet,
} from '../../components/expenses/ExpenseSheets'
import { Button, EmptyState, ErrorState, IconButton } from '../../components/ui'
import { calculateTransactionsFromExpenses } from './utils/expenseUtils'
import type { Expense, ExpenseState, Member, Split } from '../../types'

type SheetState =
  | { type: 'add' }
  | { type: 'edit'; expenseId: number }
  | { type: 'delete'; expenseId: number }
  | { type: 'menu'; expenseId: number }
  | { type: 'invite' }
  | null

export default function Expenses() {
  const navigate = useNavigate()
  const { roomId } = useParams()
  const { user } = useAuth()
  const username = user?.username ?? ''

  const [members, setMembers] = useState<Member[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [roomName, setRoomName] = useState('Room')
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [loadError, setLoadError] = useState('')
  const [activeTab, setActiveTab] = useState<'expenses' | 'balances'>('expenses')
  const [isDirty, setIsDirty] = useState(false)
  const [activeSheet, setActiveSheet] = useState<SheetState>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const blocker = useBlocker(isDirty)

  const loadRoom = useCallback(async () => {
    if (!roomId) return
    setStatus('loading')
    setLoadError('')
    try {
      const [membersData, expensesData, roomsData] = await Promise.all([
        getRoomMembers(roomId),
        getExpenses(roomId),
        getMyRooms().catch(() => []),
      ])
      setMembers(membersData)
      setExpenses(expensesData)
      const found = roomsData.find((room) => String(room.room_id) === String(roomId))
      if (found) setRoomName(found.room_name)
      setStatus('success')
    } catch (error) {
      console.error('Error loading room:', error)
      setLoadError(error instanceof Error ? error.message : 'Failed to load room')
      setStatus('error')
    }
  }, [roomId])

  useEffect(() => {
    setActiveTab('expenses')
    setIsDirty(false)
    setActiveSheet(null)
    setRoomName('Room')
    void loadRoom()
  }, [loadRoom])

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (isDirty) event.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  const netTransactions = useMemo(() => calculateTransactionsFromExpenses(expenses), [expenses])
  const summary = useMemo(
    () => summarizeRoom(expenses, netTransactions, username),
    [expenses, netTransactions, username],
  )
  const settlements = useMemo(() => getSettlements(netTransactions), [netTransactions])

  const handleTogglePaid = (expenseId: number, personUsername: string) => {
    const target = expenses.find((item) => item.id === expenseId)
    if (!target) return
    if (target.paid_by_username === personUsername) return
    const split = target.splits.find((item) => item.user_username === personUsername)
    if (!split || parseAmount(split.amount_owed) === 0) return
    setExpenses((prev) =>
      prev.map((expense) =>
        expense.id === expenseId
          ? {
              ...expense,
              splits: expense.splits.map((item) =>
                item.user_username === personUsername ? { ...item, is_paid: !item.is_paid } : item,
              ),
            }
          : expense,
      ),
    )
    setIsDirty(true)
  }

  const handleTransactionComplete = (pair: [string, string]) => {
    const [from, to] = pair
    setExpenses((prev) =>
      prev.map((expense) => {
        const updatedSplits = expense.splits.map((split) => {
          if (expense.paid_by_username === to && split.user_username === from && split.is_paid === false) {
            return { ...split, is_paid: true }
          }
          if (expense.paid_by_username === from && split.user_username === to && split.is_paid === false) {
            return { ...split, is_paid: true }
          }
          return split
        })
        return { ...expense, splits: updatedSplits }
      }),
    )
    setIsDirty(true)
  }

  const handleSaveExpenseAmounts = async (expenseId: number, updatedSplits: Split[]) => {
    const expense = expenses.find((item) => item.id === expenseId)
    if (!expense || !roomId) return
    const allCompleted = updatedSplits.every(
      (split) => parseAmount(split.amount_owed) === 0 || split.is_paid,
    )
    const payload: ExpenseState = {
      id: expenseId,
      splits: updatedSplits.map((split) => ({
        id: split.id,
        amount_owed: parseAmount(split.amount_owed),
        is_paid: split.is_paid,
      })),
      transaction_complete: allCompleted,
    }
    try {
      await saveExpenseStates(roomId, [payload])
      setExpenses((prev) =>
        prev.map((item) =>
          item.id === expenseId
            ? { ...item, splits: updatedSplits, transaction_complete: allCompleted }
            : item,
        ),
      )
      setActiveSheet(null)
      toast.success('Expense updated')
    } catch (error) {
      console.error('Error saving expense:', error)
      toast.error('Failed to save changes')
    }
  }

  const handleSaveChanges = async () => {
    if (saving || !roomId) return
    setSaving(true)
    const payload: ExpenseState[] = expenses.map((expense) => {
      const allCompleted = expense.splits.every(
        (split) => parseAmount(split.amount_owed) === 0 || split.is_paid,
      )
      return {
        id: expense.id,
        splits: expense.splits.map((split) => ({
          id: split.id,
          amount_owed: parseAmount(split.amount_owed),
          is_paid: split.is_paid,
        })),
        transaction_complete: allCompleted,
      }
    })
    try {
      await saveExpenseStates(roomId, payload)
      toast.success('Changes saved successfully')
      setIsDirty(false)
    } catch (error) {
      console.error('Error saving states:', error)
      toast.error('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async (expense: Expense) => {
    if (deleting) return
    setDeleting(true)
    try {
      await deleteExpense(expense.room_id, expense.id)
      setExpenses((prev) => prev.filter((item) => item.id !== expense.id))
      setActiveSheet(null)
      toast.success('Expense deleted')
    } catch (error) {
      console.error('Error deleting expense:', error)
      toast.error('Failed to delete expense')
    } finally {
      setDeleting(false)
    }
  }

  const activeExpense =
    activeSheet && activeSheet.type !== 'add' && activeSheet.type !== 'invite'
      ? expenses.find((item) => item.id === activeSheet.expenseId) ?? null
      : null

  const goBack = () => navigate('/rooms')

  if (status === 'loading') {
    return (
      <AppShell activeRoomId={roomId ? Number(roomId) : undefined}>
        <div className="mx-auto w-full max-w-[460px] px-5 pb-10 pt-5 sm:px-6 lg:max-w-none lg:px-12 lg:py-8">
          <div className="flex items-center gap-3">
            <IconButton label="Back to rooms" variant="outline" onClick={goBack}>
              <ArrowLeft size={16} />
            </IconButton>
            <div className="h-5 w-40 animate-pulse rounded-md bg-[#E4EAE4]" />
          </div>
          <div className="mt-5 animate-pulse space-y-3">
            <div className="h-10 w-full rounded-[14px] bg-[#ECEFEA]" />
            <div className="h-[104px] w-full rounded-[22px] bg-[#E2E9E4]" />
            <div className="flex items-center justify-between pt-1">
              <div className="h-4 w-24 rounded bg-[#E4EAE4]" />
              <div className="h-3 w-14 rounded bg-[#E8ECE8]" />
            </div>
            {[0, 1, 2].map((item) => (
              <div key={item} className="h-[134px] rounded-[20px] border border-line bg-paper p-3.5">
                <div className="flex items-start gap-3">
                  <div className="h-9 w-9 rounded-[11px] bg-[#EDF0EC]" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-3 w-36 rounded bg-[#E6EBE6]" />
                    <div className="h-2.5 w-28 rounded bg-[#EBEEEA]" />
                  </div>
                  <div className="h-3 w-16 rounded bg-[#E6EBE6]" />
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map((k) => (
                    <div key={k} className="h-8 rounded-[10px] bg-[#F0F3EF]" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-[11px] text-muted">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-mint2 border-t-pine" />
            Loading this room…
          </p>
        </div>
      </AppShell>
    )
  }

  if (status === 'error') {
    return (
      <AppShell activeRoomId={roomId ? Number(roomId) : undefined}>
        <div className="mx-auto w-full max-w-[460px] px-5 pb-10 pt-5 sm:px-6 lg:max-w-none lg:px-12 lg:py-8">
          <div className="flex items-center gap-3">
            <IconButton label="Back to rooms" variant="outline" onClick={goBack}>
              <ArrowLeft size={16} />
            </IconButton>
            <h1 className="text-[16px] font-semibold text-ink">{roomName}</h1>
          </div>
          <div className="mx-auto mt-8 max-w-[520px]">
            <ErrorState
              title="We couldn’t load this room."
              description={loadError || 'Check your connection and try again. Nothing has been changed.'}
              action={
                <Button icon={<RefreshCw size={15} />} onClick={() => void loadRoom()}>
                  Try again
                </Button>
              }
              hint="Your data is safe — nothing was changed."
            />
          </div>
        </div>
      </AppShell>
    )
  }

  return (
    <>
      <AppShell activeRoomId={roomId ? Number(roomId) : undefined}>
        <div
          className={cn(
            'mx-auto w-full max-w-[460px] px-5 pt-5 sm:px-6 lg:max-w-none lg:px-12 lg:py-8',
            isDirty ? 'pb-44 lg:pb-10' : 'pb-32 lg:pb-10',
          )}
        >
          <div className="space-y-4 lg:space-y-5">
            <RoomHeader
              roomName={roomName}
              memberCount={members.length}
              expenseCount={expenses.length}
              onBack={goBack}
              onInvite={() => setActiveSheet({ type: 'invite' })}
              onAdd={() => setActiveSheet({ type: 'add' })}
            />

            <RoomTabs
              active={activeTab}
              onChange={setActiveTab}
              openCount={summary.openCount}
              isDirty={isDirty}
              saving={saving}
              onSave={() => void handleSaveChanges()}
            />

            {activeTab === 'expenses' ? (
              <>
                <div className="lg:hidden">
                  <RoomSummaryCard summary={summary} memberCount={members.length} />
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_332px] lg:items-start">
                  <section className="min-w-0">
                    <div className="flex items-center justify-between pt-1 lg:pt-0">
                      <h2 className="text-[14px] font-semibold text-ink lg:text-[18px]">Recent expenses</h2>
                      <span className="text-[10.5px] text-muted lg:text-[11.5px]">
                        {expenses.length} item{expenses.length === 1 ? '' : 's'}
                      </span>
                    </div>

                    {expenses.length === 0 ? (
                      <div className="mt-3">
                        <EmptyState
                          title="No expenses yet."
                          description="Add the first one — dinner, tickets, rent — and we’ll split it across the room."
                          action={
                            <Button icon={<Plus size={16} />} onClick={() => setActiveSheet({ type: 'add' })}>
                              Add first expense
                            </Button>
                          }
                          hint="Equal split by default. Customize it any time."
                        >
                          <div className="relative h-[96px] w-[96px]" aria-hidden="true">
                            <span className="absolute inset-0 rounded-full bg-mint" />
                            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-pine">
                              <Receipt size={36} />
                            </span>
                            <span className="absolute right-0 top-0 flex h-7 w-7 items-center justify-center rounded-full bg-lime text-ink">
                              <Plus size={13} strokeWidth={2.4} />
                            </span>
                          </div>
                        </EmptyState>
                      </div>
                    ) : (
                      <>
                        <div className="mt-3 space-y-3 lg:space-y-3.5">
                          {expenses.map((expense) => (
                            <ExpenseCard
                              key={expense.id}
                              expense={expense}
                              onTogglePaid={handleTogglePaid}
                              onMenu={(target) =>
                                setActiveSheet({ type: 'menu', expenseId: target.id })
                              }
                            />
                          ))}
                        </div>
                        <p className="mt-5 hidden text-[11.5px] leading-[1.55] text-muted lg:block">
                          New expenses save instantly. Split edits save on confirm;
                          <br />
                          marking a split as paid waits for Save changes.
                        </p>
                      </>
                    )}
                  </section>

                  <div className="hidden lg:sticky lg:top-8 lg:block">
                    <PinnedBalancesCard
                      summary={summary}
                      settlements={settlements}
                      onMarkPaid={handleTransactionComplete}
                      onOpenBalances={() => setActiveTab('balances')}
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="mx-auto w-full max-w-[720px] pt-1 lg:mx-0">
                <BalancesTab
                  roomName={roomName}
                  summary={summary}
                  settlements={settlements}
                  onMarkPaid={handleTransactionComplete}
                  onBackToExpenses={() => setActiveTab('expenses')}
                />
              </div>
            )}
          </div>
        </div>

        <RoomDock
          activeTab={activeTab}
          openCount={summary.openCount}
          onTab={setActiveTab}
          onAdd={() => setActiveSheet({ type: 'add' })}
        />

        {isDirty && <UnsavedSaveBar saving={saving} onSave={() => void handleSaveChanges()} />}
      </AppShell>

      {activeSheet?.type === 'add' && roomId && (
        <AddExpenseSheet
          roomId={roomId}
          roomName={roomName}
          members={members}
          onClose={() => setActiveSheet(null)}
          onAdded={(newExpense) => setExpenses((prev) => [...prev, newExpense])}
        />
      )}

      {activeSheet?.type === 'edit' && activeExpense && (
        <EditSplitSheet
          expense={activeExpense}
          members={members}
          onClose={() => setActiveSheet(null)}
          onSave={handleSaveExpenseAmounts}
          onDeleteRequest={(expense) => setActiveSheet({ type: 'delete', expenseId: expense.id })}
        />
      )}

      {activeSheet?.type === 'menu' && activeExpense && (
        <ExpenseMenuSheet
          expense={activeExpense}
          onClose={() => setActiveSheet(null)}
          onEdit={() => setActiveSheet({ type: 'edit', expenseId: activeExpense.id })}
          onDelete={() => setActiveSheet({ type: 'delete', expenseId: activeExpense.id })}
        />
      )}

      {activeSheet?.type === 'delete' && activeExpense && (
        <ConfirmDeleteSheet
          expense={activeExpense}
          loading={deleting}
          onCancel={() => setActiveSheet(null)}
          onConfirm={() => void handleConfirmDelete(activeExpense)}
        />
      )}

      {activeSheet?.type === 'invite' && roomId && (
        <InviteMemberSheet
          roomId={Number(roomId)}
          roomName={roomName}
          onClose={() => setActiveSheet(null)}
        />
      )}

      {blocker.state === 'blocked' && (
        <UnsavedChangesSheet
          onLeave={() => blocker.proceed()}
          onStay={() => blocker.reset()}
        />
      )}
    </>
  )
}
