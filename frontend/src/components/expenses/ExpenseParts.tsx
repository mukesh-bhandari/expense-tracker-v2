import { ArrowLeft, ArrowRight, Check, Ellipsis, Plus, UserPlus, Users } from 'lucide-react'
import type { Expense, Split } from '../../types'
import type { RoomSummary, Settlement } from '../../lib/expenseSelectors'
import { cn, formatNPR, parseAmount } from '../../lib/format'
import { Avatar, Badge, Button, EmptyState, IconButton, Spinner } from '../ui'

export function RoomHeader({
  roomName,
  memberCount,
  expenseCount,
  onBack,
  onInvite,
  onAdd,
}: {
  roomName: string
  memberCount: number
  expenseCount: number
  onBack: () => void
  onInvite: () => void
  onAdd: () => void
}) {
  const meta = `${memberCount} member${memberCount === 1 ? '' : 's'} · ${expenseCount} expense${expenseCount === 1 ? '' : 's'}`
  return (
    <header>
      <div className="flex items-center gap-3 lg:hidden">
        <IconButton label="Back to rooms" variant="outline" onClick={onBack}>
          <ArrowLeft size={16} />
        </IconButton>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[16px] font-semibold text-ink">{roomName}</h1>
          <p className="mt-0.5 text-[10.5px] text-muted">{meta}</p>
        </div>
        <Button size="sm" variant="secondary" icon={<UserPlus size={14} />} onClick={onInvite}>
          Invite
        </Button>
      </div>

      <div className="hidden lg:block">
        <p className="text-[11px] text-muted">Rooms / {roomName}</p>
        <div className="mt-2 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h1 className="truncate text-[34px] font-semibold leading-tight tracking-[-0.03em] text-ink">
              {roomName}
            </h1>
            <p className="mt-1.5 text-xs text-muted">{meta}</p>
          </div>
          <div className="flex shrink-0 gap-3">
            <Button variant="secondary" icon={<UserPlus size={15} />} onClick={onInvite} className="h-11">
              Invite
            </Button>
            <Button icon={<Plus size={16} />} onClick={onAdd} className="h-11">
              Add expense
            </Button>
          </div>
        </div>
      </div>
    </header>
  )
}

export function RoomTabs({
  active,
  onChange,
  openCount,
  isDirty = false,
  saving = false,
  onSave,
}: {
  active: 'expenses' | 'balances'
  onChange: (tab: 'expenses' | 'balances') => void
  openCount: number
  isDirty?: boolean
  saving?: boolean
  onSave?: () => void
}) {
  const tabs: Array<{ id: 'expenses' | 'balances'; label: string }> = [
    { id: 'expenses', label: 'Expenses' },
    { id: 'balances', label: 'Balances' },
  ]
  return (
    <div className="flex items-center justify-between gap-4">
      <div
        role="tablist"
        aria-label="Room sections"
        className="flex h-10 w-full rounded-[14px] bg-[#ECEFEA] p-1 lg:max-w-[304px]"
      >
        {tabs.map((tab) => {
          const selected = active === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-[11px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine',
                selected ? 'border border-line bg-paper text-ink shadow-sm' : 'text-muted hover:text-ink2',
              )}
            >
              {tab.label}
              {tab.id === 'balances' && openCount > 0 && (
                <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-soft px-1 text-[9px] font-bold text-amber">
                  {openCount}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {onSave && (
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {isDirty ? (
            <>
              <span className="flex items-center gap-1.5 text-[11.5px] font-medium text-amber">
                <span className="h-2 w-2 rounded-full bg-amber" />
                Unsaved changes
              </span>
              <Button size="sm" loading={saving} onClick={onSave}>
                {saving ? 'Saving…' : 'Save changes'}
              </Button>
            </>
          ) : (
            <span className="flex items-center gap-2 text-[11.5px] text-muted">
              <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-mint text-pine">
                <Check size={11} strokeWidth={2.5} />
              </span>
              All changes saved
            </span>
          )}
        </div>
      )}
    </div>
  )
}

export function RoomSummaryCard({
  summary,
  memberCount,
}: {
  summary: RoomSummary
  memberCount: number
}) {
  const { totalSpent, expenseCount, openCount, youOwe, owedToYou } = summary
  let balanceLabel = 'No balances yet'
  if (youOwe > 0) balanceLabel = `You owe ${formatNPR(youOwe)}`
  else if (owedToYou > 0) balanceLabel = `You’re owed ${formatNPR(owedToYou)}`
  else if (openCount > 0) balanceLabel = 'None of your balances'

  return (
    <section className="rounded-[22px] bg-deep px-4 py-4 text-paper">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="eyebrow text-mint2">Total spent</p>
          <p className="num mt-1 text-[28px] font-medium leading-none tracking-[-0.02em] text-paper">
            {formatNPR(totalSpent)}
          </p>
        </div>
        <Badge tone={openCount > 0 ? 'deep' : 'mint'} className="mt-0.5">
          {openCount > 0 ? `${openCount} open` : 'All even'}
        </Badge>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p className="text-[10.5px] text-mint2">
          {expenseCount} expense{expenseCount === 1 ? '' : 's'} · {memberCount} member
          {memberCount === 1 ? '' : 's'}
        </p>
        <p className={cn('text-right text-[10.5px] font-medium', youOwe > 0 ? 'text-[#FFD39B]' : 'text-mint2')}>
          {balanceLabel}
        </p>
      </div>
    </section>
  )
}

function SplitPill({
  split,
  isPayer,
  onToggle,
}: {
  split: Split
  isPayer: boolean
  onToggle: (username: string) => void
}) {
  const amount = parseAmount(split.amount_owed)
  const skipped = amount === 0
  const status = skipped ? 'skipped' : isPayer ? 'payer' : split.is_paid ? 'paid' : 'pending'
  const styles: Record<string, string> = {
    paid: 'border-[#D5ECE0] bg-[#ECF7F1]',
    payer: 'border-[#D1E9DE] bg-pine-soft',
    pending: 'border-[#F4E1C9] bg-[#FFF7EC]',
    skipped: 'border-[#E5E8E2] bg-[#F0F2EE]',
  }
  const interactive = !isPayer && !skipped
  const content = (
    <>
      <span
        className={cn(
          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full lg:h-[18px] lg:w-[18px]',
          status === 'paid' && 'bg-paid text-white',
          status === 'payer' && 'bg-pine-soft text-pine',
          status === 'pending' && 'border-[1.5px] border-amber bg-paper',
          status === 'skipped' && 'bg-[#D4DAD5] text-[#7C8A83]',
        )}
        aria-hidden="true"
      >
        {(status === 'paid' || status === 'payer') && <Check size={10} strokeWidth={2.6} />}
        {status === 'skipped' && <span className="block h-[1.5px] w-2 -rotate-45 rounded bg-current" />}
      </span>
      <span className={cn('min-w-0 flex-1 truncate', status === 'skipped' ? 'text-faint' : 'text-ink2')}>
        {split.user_username}
      </span>
      <span className={cn('num shrink-0', status === 'skipped' ? 'text-[10px] text-faint' : 'text-ink')}>
        {skipped ? 'Skipped' : formatNPR(amount)}
      </span>
    </>
  )

  const className = cn(
    'flex h-9 min-w-0 items-center gap-1.5 rounded-[10px] border px-2 text-left text-[10.5px] font-medium lg:h-10 lg:gap-2 lg:rounded-[11px] lg:px-2.5 lg:text-[11.5px]',
    styles[status],
    interactive &&
      'transition hover:brightness-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-1',
  )

  if (!interactive) return <div className={className}>{content}</div>

  return (
    <button
      type="button"
      aria-pressed={split.is_paid}
      aria-label={`${split.is_paid ? 'Mark' : 'Mark'} ${split.user_username}’s share of ${formatNPR(amount)} as ${split.is_paid ? 'unpaid' : 'paid'}`}
      onClick={() => onToggle(split.user_username)}
      className={className}
    >
      {content}
    </button>
  )
}

export function ExpenseCard({
  expense,
  onTogglePaid,
  onMenu,
}: {
  expense: Expense
  onTogglePaid: (expenseId: number, username: string) => void
  onMenu: (expense: Expense) => void
}) {
  const metaParts = [`Paid by ${expense.paid_by_username}`]
  if (expense.bs_date) metaParts.push(expense.bs_date)
  return (
    <article className="rounded-[20px] border border-line bg-paper p-3 lg:rounded-[22px] lg:p-4">
      <div className="flex items-start gap-2.5 lg:gap-3">
        <span
          aria-hidden="true"
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[11px] bg-[#EDF4EF] text-pine lg:h-[42px] lg:w-[42px] lg:rounded-[13px]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M7 4h10v16l-2.5-1.5L12 20l-2.5-1.5L7 20V4Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M10 8.5h4M10 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13.5px] font-semibold leading-snug text-ink lg:text-[16px]">
            {expense.item}
          </h3>
          <p className="mt-0.5 truncate text-[10.5px] text-muted lg:text-[11.5px]">{metaParts.join(' · ')}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <span className="num whitespace-nowrap pt-0.5 text-[14px] font-semibold text-ink lg:text-[16px]">
            {formatNPR(parseAmount(expense.price))}
          </span>
          <IconButton
            label={`Actions for ${expense.item}`}
            variant="ghost"
            size="sm"
            onClick={() => onMenu(expense)}
          >
            <Ellipsis size={16} />
          </IconButton>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5 lg:mt-4 lg:grid-cols-4 lg:gap-2">
        {expense.splits.map((split) => (
          <SplitPill
            key={split.id}
            split={split}
            isPayer={expense.paid_by_username === split.user_username}
            onToggle={(username) => onTogglePaid(expense.id, username)}
          />
        ))}
      </div>
    </article>
  )
}

function SettleCard({
  settlement,
  onMarkPaid,
}: {
  settlement: Settlement
  onMarkPaid: (pair: [string, string]) => void
}) {
  return (
    <article className="rounded-[20px] border border-line bg-paper p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Avatar name={settlement.from} size="sm" />
          <span className="truncate text-[12.5px] font-semibold text-ink">{settlement.from}</span>
          <span className="text-[9.5px] text-muted">owes</span>
          <Avatar name={settlement.to} size="sm" />
          <span className="truncate text-[12.5px] font-semibold text-ink">{settlement.to}</span>
        </div>
        <span className="num shrink-0 text-[13.5px] font-semibold text-ink">
          {formatNPR(settlement.amount)}
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <Badge tone="amber" className="h-[24px]">
          Unpaid
        </Badge>
        <Button
          size="sm"
          className="h-9 rounded-[11px] px-4 text-[11px]"
          onClick={() => onMarkPaid([settlement.from, settlement.to])}
        >
          Mark as paid
        </Button>
      </div>
    </article>
  )
}

export function BalancesTab({
  roomName,
  summary,
  settlements,
  onMarkPaid,
  onBackToExpenses,
}: {
  roomName: string
  summary: RoomSummary
  settlements: Settlement[]
  onMarkPaid: (pair: [string, string]) => void
  onBackToExpenses: () => void
}) {
  const owing = summary.youOwe > 0
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className={cn(
            'rounded-[18px] border px-3.5 py-3',
            owing ? 'border-amber-line bg-amber-soft' : 'border-[#CFE9DD] bg-[#EAF7F1]',
          )}
        >
          <p className={cn('text-[10.5px] font-medium', owing ? 'text-amber' : 'text-pine')}>You owe</p>
          <p className="num mt-1 text-[19px] font-semibold text-ink">{formatNPR(summary.youOwe)}</p>
          <p className={cn('mt-1 text-[10px]', owing ? 'text-amber' : 'text-pine')}>
            {owing ? 'to settle up' : 'nothing pending'}
          </p>
        </div>
        <div className="rounded-[18px] border border-[#CFE9DD] bg-[#EAF7F1] px-3.5 py-3">
          <p className="text-[10.5px] font-medium text-pine">You’re owed</p>
          <p className="num mt-1 text-[19px] font-semibold text-ink">{formatNPR(summary.owedToYou)}</p>
          <p className="mt-1 text-[10px] text-pine">
            {summary.owedToYou > 0 ? 'coming your way' : 'all settled'}
          </p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-ink">Open settlements</h2>
          <span className="text-[10.5px] text-muted">{settlements.length} open</span>
        </div>

        {settlements.length > 0 ? (
          <>
            <div className="mt-3 space-y-2.5">
              {settlements.map((settlement) => (
                <SettleCard key={settlement.key} settlement={settlement} onMarkPaid={onMarkPaid} />
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 text-[10.5px] leading-relaxed text-muted">
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line2 text-[8px] font-bold">
                i
              </span>
              Marking a settlement updates its splits. Save changes to keep it.
            </p>
          </>
        ) : (
          <div className="mt-3">
            <EmptyState
              title="Everyone’s square."
              description={`No outstanding balances in ${roomName}. When splits change, settlements will show up here.`}
              action={
                <Button variant="secondary" iconRight={<ArrowRight size={15} />} onClick={onBackToExpenses}>
                  Back to expenses
                </Button>
              }
              hint="Nice work — nothing to chase."
              icon={<Check size={36} strokeWidth={2.2} />}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export function PinnedBalancesCard({
  summary,
  settlements,
  onMarkPaid,
  onOpenBalances,
}: {
  summary: RoomSummary
  settlements: Settlement[]
  onMarkPaid: (pair: [string, string]) => void
  onOpenBalances: () => void
}) {
  const top = summary.youOwe > 0 ? summary.youOwe : summary.owedToYou
  const topLabel = summary.youOwe > 0 ? 'You owe' : summary.owedToYou > 0 ? 'You’re owed' : 'You’re all even'
  return (
    <aside className="rounded-[24px] border border-line bg-paper p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[17px] font-semibold text-ink">Balances</h2>
        <Badge tone={summary.openCount > 0 ? 'amber' : 'mint'}>
          {summary.openCount > 0 ? `${summary.openCount} open` : 'Settled'}
        </Badge>
      </div>
      <p className="mt-1 text-[11.5px] text-muted">Who owes whom, at a glance.</p>

      <div
        className={cn(
          'mt-4 flex items-center justify-between rounded-[16px] border px-3.5 py-3',
          summary.youOwe > 0 ? 'border-amber-line bg-amber-soft' : 'border-[#CFE9DD] bg-[#EAF7F1]',
        )}
      >
        <div>
          <p className={cn('text-[11px] font-medium', summary.youOwe > 0 ? 'text-amber' : 'text-pine')}>
            {topLabel}
          </p>
          <p className="num mt-1 text-[19px] font-semibold text-ink">{formatNPR(top)}</p>
        </div>
        <ArrowRight size={18} className={summary.youOwe > 0 ? 'text-amber' : 'text-pine'} />
      </div>

      {settlements.length > 0 ? (
        <div className="mt-3">
          {settlements.slice(0, 3).map((settlement, index) => (
            <div
              key={settlement.key}
              className={cn(
                'flex items-center justify-between gap-3 py-3',
                index > 0 && 'border-t border-line',
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xs text-ink2">
                  {settlement.from} owes {settlement.to}
                </p>
                <p className="num mt-1 text-[12.5px] font-semibold text-ink">
                  {formatNPR(settlement.amount)}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                className="h-8 shrink-0 rounded-[11px] px-3 text-[10.5px]"
                onClick={() => onMarkPaid([settlement.from, settlement.to])}
              >
                Mark paid
              </Button>
            </div>
          ))}
          {settlements.length > 3 && (
            <p className="pt-1 text-[10.5px] text-muted">+{settlements.length - 3} more settlements</p>
          )}
        </div>
      ) : (
        <p className="mt-4 rounded-[14px] bg-[#F7F8F5] px-3.5 py-3 text-[11.5px] text-muted">
          All settled up — nothing outstanding.
        </p>
      )}

      <Button variant="secondary" fullWidth className="mt-4 h-11" onClick={onOpenBalances}>
        Open balances
      </Button>
    </aside>
  )
}

export function UnsavedSaveBar({
  saving,
  onSave,
}: {
  saving: boolean
  onSave: () => void
}) {
  return (
    <div className="fixed inset-x-0 bottom-[calc(110px+env(safe-area-inset-bottom))] z-40 px-4 lg:hidden">
      <div className="mx-auto flex max-w-[398px] items-center justify-between gap-3 rounded-[18px] bg-deep px-4 py-3 text-paper shadow-[0_14px_36px_rgba(16,37,30,0.28)]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-lime" />
          <p className="truncate text-[11.5px] font-medium">Unsaved changes</p>
        </div>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          aria-busy={saving || undefined}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-[12px] bg-lime px-3.5 text-[11px] font-bold text-ink transition hover:bg-[#cbe96f] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving && <Spinner className="h-3.5 w-3.5" />}
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}

export function RoomMembersCard({
  names,
  total,
}: {
  names: string[]
  total: number
}) {
  return (
    <div className="flex items-center gap-2 text-[10.5px] text-muted">
      <Users size={13} />
      {names.slice(0, 3).join(', ')}
      {total > 3 ? ` +${total - 3}` : ''}
    </div>
  )
}
