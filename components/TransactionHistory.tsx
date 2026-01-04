'use client'

import { format } from 'date-fns'
import { cn } from '@/lib/utils'

export interface Transaction {
  id: string
  amount: number
  type: 'investment' | 'withdrawal' | 'dividend'
  date: Date
}

interface TransactionHistoryProps {
  transactions: Transaction[]
}

const transactionIcons = {
  investment: '💰',
  withdrawal: '💸',
  dividend: '📈',
}

const transactionLabels = {
  investment: 'Invested',
  withdrawal: 'Withdrawn',
  dividend: 'Dividend',
}

export default function TransactionHistory({ transactions }: TransactionHistoryProps) {
  if (transactions.length === 0) {
    return (
      <div className="clay-card p-6 text-center">
        <p className="text-slate-600 font-ui">No transactions yet</p>
        <p className="text-sm text-slate-500 mt-2">Start investing to see your history</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-heading font-bold text-slate-900 px-1">
        Recent Transactions
      </h3>
      {transactions.map((transaction) => (
        <div
          key={transaction.id}
          className="clay-card p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-clay bg-emerald-100 flex items-center justify-center text-2xl">
              {transactionIcons[transaction.type]}
            </div>
            <div>
              <p className="font-ui font-semibold text-slate-900">
                {transactionLabels[transaction.type]}
              </p>
              <p className="text-sm text-slate-600 font-ui">
                {format(transaction.date, 'MMM dd, yyyy')}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={cn(
              'font-ui font-bold number text-lg',
              transaction.type === 'withdrawal' ? 'text-red-600' : 'text-slate-900'
            )}>
              {transaction.type === 'withdrawal' ? '-' : '+'}₹{transaction.amount}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

