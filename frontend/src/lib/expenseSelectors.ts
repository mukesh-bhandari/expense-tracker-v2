import type { Expense, NetTransactions } from '../types'
import { parseAmount } from './format'

export interface RoomSummary {
  totalSpent: number
  expenseCount: number
  openCount: number
  youOwe: number
  owedToYou: number
}

export interface Settlement {
  key: string
  from: string
  to: string
  amount: number
}

export function summarizeRoom(
  expenses: Expense[],
  transactions: NetTransactions,
  username: string,
): RoomSummary {
  let totalSpent = 0
  for (const expense of expenses) totalSpent += parseAmount(expense.price)

  let youOwe = 0
  let owedToYou = 0
  for (const [key, amount] of Object.entries(transactions)) {
    const [from, to] = key.split('->')
    if (from === username) youOwe += amount
    if (to === username) owedToYou += amount
  }

  return {
    totalSpent,
    expenseCount: expenses.length,
    openCount: Object.keys(transactions).length,
    youOwe: Math.round(youOwe * 100) / 100,
    owedToYou: Math.round(owedToYou * 100) / 100,
  }
}

export function getSettlements(transactions: NetTransactions): Settlement[] {
  return Object.entries(transactions)
    .map(([key, amount]) => {
      const [from, to] = key.split('->')
      return { key, from, to, amount }
    })
    .filter((s) => s.amount > 0.01)
    .sort((a, b) => b.amount - a.amount || a.key.localeCompare(b.key))
}
