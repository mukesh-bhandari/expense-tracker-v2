import { useState, type FormEvent } from 'react'
import {
  AlertTriangle,
  Calendar,
  ChevronDown,
  Pencil,
  Plus,
  Receipt,
  Scale,
  Trash2,
  User,
} from 'lucide-react'
import { toast } from 'sonner'
import { addExpense } from '../../api/expenses'
import type { Expense, Member, Split } from '../../types'
import { cn, formatNPR, parseAmount } from '../../lib/format'
import NepaliDatePicker from '../NepaliDatePicker'
import { Avatar, AvatarStack, Button, Field, Sheet } from '../ui'

// ---------------------------------------------------------------------------
// Add expense
// ---------------------------------------------------------------------------

export function AddExpenseSheet({
  roomId,
  roomName,
  members,
  onClose,
  onAdded,
}: {
  roomId: string
  roomName: string
  members: Member[]
  onClose: () => void
  onAdded: (expense: Expense) => void
}) {
  const [item, setItem] = useState('')
  const [price, setPrice] = useState('')
  const [paidBy, setPaidBy] = useState('')
  const [date, setDate] = useState('')
  const [isAdding, setIsAdding] = useState(false)

  const priceNum = parseAmount(price)
  const eligible = members.length
  const perPerson = eligible > 0 && priceNum > 0 ? Math.round((priceNum / eligible) * 100) / 100 : 0

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isAdding) return
    if (!item.trim() || !price || !paidBy) {
      toast.error('Please fill in all fields')
      return
    }
    setIsAdding(true)
    try {
      const data = await addExpense(roomId, {
        item: item.trim(),
        price: parseFloat(price),
        paidBy: parseInt(paidBy, 10),
        date: date || '',
      })
      toast.success('Expense added')
      onAdded(data.expense)
      onClose()
    } catch (error) {
      console.error('Error adding expense:', error)
      toast.error('Failed to add expense')
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <Sheet
      open
      onClose={onClose}
      size="md"
      dismissible={!isAdding}
      title="Add expense"
      description={roomName}
      footer={
        <Button
          type="submit"
          form="add-expense-form"
          size="lg"
          fullWidth
          loading={isAdding}
          icon={<Plus size={17} />}
        >
          {isAdding ? 'Adding…' : 'Add expense'}
        </Button>
      }
    >
      <form id="add-expense-form" onSubmit={handleSubmit} className="space-y-4 pt-1">
        <Field
          label="What was it for?"
          placeholder="e.g. Lakeside dinner"
          value={item}
          onChange={(event) => setItem(event.target.value)}
          icon={<Receipt size={16} />}
          disabled={isAdding}
          autoFocus
          data-autofocus
          required
        />

        <div>
          <label htmlFor="expense-amount" className="mb-1.5 block text-[11.5px] font-medium text-ink2">
            Amount
          </label>
          <div className="flex h-[70px] items-center gap-2 rounded-[16px] border border-line2 bg-paper px-4 transition focus-within:border-pine focus-within:ring-2 focus-within:ring-pine/25">
            <span className="text-[13px] font-medium text-muted">NPR</span>
            <input
              id="expense-amount"
              type="text"
              inputMode="decimal"
              placeholder="0.00"
              value={price}
              onChange={(event) => {
                if (/^(\d+(\.\d{0,2})?)?$/.test(event.target.value)) setPrice(event.target.value)
              }}
              disabled={isAdding}
              required
              className="num min-w-0 flex-1 bg-transparent text-[29px] font-medium text-ink outline-none placeholder:text-faint"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="expense-paid-by" className="mb-1.5 block text-[11.5px] font-medium text-ink2">
              Paid by
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted">
                <User size={16} />
              </span>
              <select
                id="expense-paid-by"
                value={paidBy}
                onChange={(event) => setPaidBy(event.target.value)}
                required
                disabled={isAdding}
                className="h-12 w-full appearance-none rounded-[14px] border border-line2 bg-paper pl-10 pr-9 text-[16px] text-ink focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25 disabled:opacity-60 sm:text-[13px]"
              >
                <option value="" disabled>
                  Select person
                </option>
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.username}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11.5px] font-medium text-ink2">Date</label>
            <div className="relative">
              <NepaliDatePicker
                className="!w-full"
                inputClassName="h-12 w-full rounded-[14px] border border-line2 bg-paper px-3.5 pr-9 text-[16px] text-ink placeholder:text-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25 sm:text-[13px]"
                placeholder="Select date"
                value={date}
                onChange={(value) => setDate(value)}
                options={{ calenderLocale: 'en', valueLocale: 'en' }}
              />
              {!date && (
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] text-faint sm:text-[13px]">
                  Select date
                </span>
              )}
              <Calendar
                size={15}
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
            </div>
          </div>
        </div>

        <div className="rounded-[18px] border border-[#CFE7DB] bg-pine-soft px-3.5 py-3.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12.5px] font-semibold text-pine">Split equally</p>
            <p className="text-[10px] text-pine/75">Edit after adding</p>
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            {members.length > 0 ? (
              <AvatarStack names={members.map((m) => m.username)} max={4} total={members.length} size="xs" />
            ) : (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-paper text-muted">
                <User size={12} />
              </span>
            )}
            <p className="min-w-0 text-[11.5px] text-ink2">
              {eligible > 0
                ? `${eligible} ${eligible === 1 ? 'person' : 'people'}${priceNum > 0 ? ` · ${formatNPR(perPerson)} each` : ''}`
                : 'Members will load once the room is ready'}
            </p>
          </div>
          <p className="mt-2 text-[9.5px] text-muted">
            Equal split by default. You can fine-tune or skip shares in Edit split.
          </p>
        </div>
      </form>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Edit split
// ---------------------------------------------------------------------------

interface SplitRow {
  userId: number
  username: string
  amount: string
  skipped: boolean
  prevAmount: string | null
}

function inputAmount(value: number) {
  if (!Number.isFinite(value) || value === 0) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(2)
}

function buildInitialRows(expense: Expense, members: Member[]): SplitRow[] {
  const splitsMap: Record<number, Split> = {}
  expense.splits.forEach((split) => {
    splitsMap[split.user_id] = split
  })
  return members.map((member) => {
    const split = splitsMap[member.id]
    if (split) {
      const amountVal = parseAmount(split.amount_owed)
      return {
        userId: member.id,
        username: member.username,
        amount: inputAmount(amountVal),
        skipped: amountVal === 0,
        prevAmount: amountVal === 0 ? null : inputAmount(amountVal),
      }
    }
    return {
      userId: member.id,
      username: member.username,
      amount: '0',
      skipped: true,
      prevAmount: null,
    }
  })
}

export function EditSplitSheet({
  expense,
  members,
  onClose,
  onSave,
  onDeleteRequest,
}: {
  expense: Expense
  members: Member[]
  onClose: () => void
  onSave: (expenseId: number, updatedSplits: Split[]) => Promise<void>
  onDeleteRequest: (expense: Expense) => void
}) {
  const [rows, setRows] = useState<SplitRow[]>(() => buildInitialRows(expense, members))
  const [isSaving, setIsSaving] = useState(false)

  const price = parseAmount(expense.price)
  const totalAllocated = rows.reduce((sum, row) => sum + (parseFloat(row.amount) || 0), 0)
  const remaining = Math.round((price - totalAllocated) * 100) / 100
  const nonSkippedCount = rows.filter((row) => !row.skipped).length
  const balanced = Math.abs(remaining) <= 0.1
  const canSave = balanced && nonSkippedCount >= 1
  const barPercent = price > 0 ? Math.max(0, Math.min(100, (totalAllocated / price) * 100)) : 0

  const handleToggleSkip = (userId: number) => {
    setRows((prev) =>
      prev.map((row) => {
        if (row.userId !== userId) return row
        if (row.skipped) return { ...row, skipped: false, amount: row.prevAmount ?? '0' }
        return { ...row, skipped: true, prevAmount: row.amount, amount: '0' }
      }),
    )
  }

  const handleAmountChange = (userId: number, value: string) => {
    if (value !== '' && !/^\d*(\.\d{0,2})?$/.test(value)) return
    setRows((prev) => prev.map((row) => (row.userId === userId ? { ...row, amount: value } : row)))
  }

  const handleDistributeEqually = () => {
    const eligible = rows.filter((row) => !row.skipped)
    if (!eligible.length) return
    const share = Math.round((price / eligible.length) * 100) / 100
    setRows((prev) =>
      prev.map((row) => (row.skipped ? row : { ...row, amount: inputAmount(share) })),
    )
  }

  const handleSave = async () => {
    if (isSaving || !canSave) return
    setIsSaving(true)
    const updatedSplits = expense.splits.map((split) => {
      const row = rows.find((r) => r.userId === split.user_id)
      if (!row) return split
      return {
        ...split,
        amount_owed: row.skipped ? '0' : String(parseFloat(parseFloat(row.amount).toFixed(2))),
      }
    })
    try {
      await onSave(expense.id, updatedSplits)
    } finally {
      setIsSaving(false)
    }
  }

  const remainingLabel = balanced
    ? 'NPR 0 left'
    : remaining > 0
      ? `${formatNPR(Math.abs(remaining))} left`
      : `${formatNPR(Math.abs(remaining))} over`

  return (
    <Sheet
      open
      onClose={onClose}
      size="md"
      dismissible={!isSaving}
      title="Edit split"
      description={`${expense.item} · Paid by ${expense.paid_by_username}`}
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={isSaving}
            onClick={() => onDeleteRequest(expense)}
            className="inline-flex h-10 items-center gap-1.5 rounded-[12px] px-2 text-xs font-semibold text-danger transition hover:bg-danger-soft disabled:opacity-50"
          >
            <Trash2 size={15} />
            Delete
          </button>
          <Button
            className="min-w-[160px]"
            loading={isSaving}
            disabled={!canSave}
            onClick={() => void handleSave()}
          >
            {isSaving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4 pt-1">
        <div className="rounded-[16px] border border-[#CFE7DB] bg-pine-soft px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11.5px] font-semibold text-pine">
              {formatNPR(totalAllocated)} allocated
            </p>
            <p className={cn('text-[11.5px] font-semibold', balanced ? 'text-pine' : 'text-danger')}>
              {formatNPR(price)} total · {remainingLabel}
            </p>
          </div>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-[#C7E2D5]">
            <div
              className={cn('h-full rounded-full transition-all', balanced ? 'bg-pine' : 'bg-danger')}
              style={{ width: `${barPercent}%` }}
            />
          </div>
          {!balanced && remaining < -0.1 && (
            <p className="mt-2 text-[10.5px] font-medium text-danger">
              Total exceeds expense amount — reduce allocations.
            </p>
          )}
          {!balanced && remaining > 0.1 && (
            <p className="mt-2 text-[10.5px] font-medium text-danger">
              Total is less than expense amount — allocate more.
            </p>
          )}
          {nonSkippedCount === 0 && (
            <p className="mt-2 text-[10.5px] font-medium text-danger">
              At least one person must be included.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between px-1 text-[8.5px] font-medium uppercase tracking-wider text-muted">
          <span>Member</span>
          <span className="flex items-center gap-6">
            <span>Included</span>
            <span className="w-[78px] text-center">Share (NPR)</span>
          </span>
        </div>

        <div className="space-y-2">
          {rows.map((row) => {
            const isPayer = row.userId === expense.paid_by
            return (
              <div
                key={row.userId}
                className={cn(
                  'flex items-center gap-2.5 rounded-[16px] border px-3 py-2.5',
                  row.skipped ? 'border-[#E6E9E4] bg-[#F2F4F0]' : 'border-line bg-paper',
                )}
              >
                <Avatar
                  name={row.username}
                  size="md"
                  className={row.skipped ? 'opacity-55' : undefined}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={cn(
                        'truncate text-[12.5px] font-semibold',
                        row.skipped ? 'text-muted' : 'text-ink',
                      )}
                    >
                      {row.username}
                    </p>
                    {isPayer && (
                      <span className="shrink-0 rounded-full bg-pine-soft px-1.5 py-0.5 text-[8.5px] font-semibold text-pine">
                        Payer
                      </span>
                    )}
                  </div>
                  {row.skipped && (
                    <p className="mt-0.5 text-[9px] text-faint">Skipped</p>
                  )}
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={!row.skipped}
                  aria-label={`${row.skipped ? 'Include' : 'Skip'} ${row.username}`}
                  disabled={isSaving}
                  onClick={() => handleToggleSkip(row.userId)}
                  className={cn(
                    'relative h-[22px] w-9 shrink-0 rounded-full transition-colors',
                    row.skipped ? 'bg-[#D5DDD7]' : 'bg-pine',
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-[2.5px] h-[17px] w-[17px] rounded-full bg-white shadow-sm transition-all',
                      row.skipped ? 'left-[2px]' : 'left-[17px]',
                    )}
                  />
                </button>
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={row.skipped || isSaving}
                  value={row.skipped ? '0.00' : row.amount}
                  onChange={(event) => handleAmountChange(row.userId, event.target.value)}
                  aria-label={`${row.username} share`}
                  className="num h-9 w-[78px] shrink-0 rounded-[10px] border border-line bg-[#F7F8F5] px-2 text-right text-[12px] text-ink outline-none focus:border-pine focus:ring-2 focus:ring-pine/20 disabled:text-faint"
                />
              </div>
            )
          })}
        </div>

        <Button
          variant="secondary"
          fullWidth
          icon={<Scale size={15} className="text-pine" />}
          onClick={handleDistributeEqually}
          disabled={nonSkippedCount === 0 || isSaving}
        >
          Distribute equally
        </Button>
      </div>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Expense actions menu
// ---------------------------------------------------------------------------

export function ExpenseMenuSheet({
  expense,
  onClose,
  onEdit,
  onDelete,
}: {
  expense: Expense
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Sheet
      open
      onClose={onClose}
      size="sm"
      title={expense.item}
      description={formatNPR(parseAmount(expense.price))}
      footer={
        <Button variant="secondary" fullWidth onClick={onClose}>
          Cancel
        </Button>
      }
    >
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onEdit}
          className="flex w-full items-center gap-3 rounded-[16px] border border-line bg-paper p-3.5 text-left transition hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-pine-soft text-pine">
            <Pencil size={17} />
          </span>
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold text-ink">Edit split</span>
            <span className="mt-0.5 block text-[10.5px] text-muted">Skip people or set custom shares</span>
          </span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="flex w-full items-center gap-3 rounded-[16px] border border-[#F0C4BD] bg-[#FFF7F5] p-3.5 text-left transition hover:bg-danger-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-danger-soft text-danger">
            <Trash2 size={17} />
          </span>
          <span className="min-w-0">
            <span className="block text-[12.5px] font-semibold text-danger">Delete expense</span>
            <span className="mt-0.5 block text-[10.5px] text-muted">Removes it for everyone</span>
          </span>
        </button>
      </div>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Confirm delete
// ---------------------------------------------------------------------------

export function ConfirmDeleteSheet({
  expense,
  loading,
  onCancel,
  onConfirm,
}: {
  expense: Expense
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  return (
    <Sheet
      open
      onClose={onCancel}
      size="sm"
      dismissible={!loading}
      icon={
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-danger-soft text-danger">
          <Trash2 size={19} />
        </span>
      }
      title="Delete expense?"
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>
            {loading ? 'Deleting…' : 'Delete expense'}
          </Button>
        </div>
      }
    >
      <p className="pt-1 text-[12.5px] leading-[1.65] text-muted">
        “{expense.item}” and its {formatNPR(parseAmount(expense.price))} split will be removed for
        everyone. This can’t be undone.
      </p>
    </Sheet>
  )
}

// ---------------------------------------------------------------------------
// Unsaved changes
// ---------------------------------------------------------------------------

export function UnsavedChangesSheet({
  onLeave,
  onStay,
}: {
  onLeave: () => void
  onStay: () => void
}) {
  return (
    <Sheet
      open
      onClose={onStay}
      size="sm"
      dismissible={false}
      icon={
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-soft text-amber">
          <AlertTriangle size={19} />
        </span>
      }
      title="Unsaved changes"
      footer={
        <div className="space-y-2.5">
          <Button fullWidth onClick={onStay}>
            Stay on this page
          </Button>
          <Button fullWidth variant="danger-soft" onClick={onLeave}>
            Leave without saving
          </Button>
        </div>
      }
    >
      <p className="pt-1 text-[12.5px] leading-[1.65] text-muted">
        You marked a split as paid. If you leave now, those changes will be lost.
      </p>
    </Sheet>
  )
}
