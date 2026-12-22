import { useState } from 'react';

import type { UserProfile } from '@/features/auth/services/userService';
import { useAuthStore } from '@/features/auth/stores/authStore';
import type { Room } from '@/features/room/types/room';
import { formatCurrency, formatSignedCurrency } from '@/shared/utils/format';
import { useRoomTransactions } from '../hooks/useRoomTransactions';
import { deleteTransaction } from '../services/budgetService';
import { computeBudgetSummary } from '../utils/budgetSummary';
import { TransactionForm } from './TransactionForm';

interface BudgetScreenProps {
  room: Room;
  members: UserProfile[];
}

/**
 * Budget section of a room.
 * Shows aggregated totals, per-member breakdown, and transaction history.
 * Only leader and treasurer can add or delete transactions.
 */
export function BudgetScreen({ room, members }: BudgetScreenProps) {
  const user = useAuthStore((state) => state.user);
  const { transactions, loading, error } = useRoomTransactions(room.id);
  const [showForm, setShowForm] = useState(false);

  const role = user ? room.memberRoles[user.uid] : undefined;
  const canManage = role === 'leader' || role === 'treasurer';

  const summary = computeBudgetSummary(transactions, room.memberIds);
  const memberMap = new Map(members.map((member) => [member.uid, member]));

  async function handleDelete(transactionId: string) {
    const confirmed = window.confirm('Delete this transaction?');
    if (!confirmed) return;
    try {
      await deleteTransaction(room.id, transactionId);
    } catch (err) {
      console.error('Failed to delete transaction:', err);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Collected" amount={summary.totalCollected} />
        <SummaryCard label="Spent" amount={summary.totalSpent} />
        <SummaryCard
          label="Pool Balance"
          amount={summary.poolBalance}
          tone={summary.poolBalance >= 0 ? 'success' : 'error'}
        />
      </section>

      <section>
        <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
          Per member
        </h3>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
          Positive balance means the pool owes them; negative balance means
          they owe the pool.
        </p>
        <div className="mt-3 rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {summary.members.map((entry) => {
              const profile = memberMap.get(entry.memberId);
              return (
                <li key={entry.memberId} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-neutral-900 dark:text-neutral-100">
                        {profile?.displayName || 'Unknown member'}
                      </p>
                      <p className="truncate text-xs text-neutral-600 dark:text-neutral-400">
                        Contributed {formatCurrency(entry.contributed)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-neutral-600 dark:text-neutral-400">
                        Share {formatCurrency(entry.share)}
                      </p>
                      <p
                        className={`text-sm font-medium ${
                          entry.balance > 0
                            ? 'text-status-success'
                            : entry.balance < 0
                              ? 'text-status-error'
                              : 'text-neutral-600 dark:text-neutral-400'
                        }`}
                      >
                        {formatSignedCurrency(entry.balance)}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {canManage && (
        <section>
          {!showForm ? (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary"
            >
              Add transaction
            </button>
          ) : (
            <TransactionForm
              room={room}
              members={members}
              onDone={() => setShowForm(false)}
              onCancel={() => setShowForm(false)}
            />
          )}
        </section>
      )}

      <section>
        <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
          History
        </h3>

        <div className="mt-3 rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          {loading && (
            <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
              Loading transactions...
            </p>
          )}

          {error && <p className="p-4 text-sm text-status-error">{error}</p>}

          {!loading && !error && transactions.length === 0 && (
            <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
              No transactions yet.
            </p>
          )}

          {!loading && !error && transactions.length > 0 && (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {transactions.map((tx) => {
                const isCollection = tx.type === 'collection';
                const member = tx.memberId
                  ? memberMap.get(tx.memberId)
                  : null;
                return (
                  <li
                    key={tx.id}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-sm px-2 py-0.5 text-xs font-medium ${
                            isCollection
                              ? 'bg-status-success/10 text-status-success'
                              : 'bg-status-error/10 text-status-error'
                          }`}
                        >
                          {isCollection ? 'Collection' : 'Expense'}
                        </span>
                        <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                          {formatCurrency(tx.amount)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm text-neutral-700 dark:text-neutral-300">
                        {tx.description || '(no description)'}
                      </p>
                      {isCollection && member && (
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
                          From {member.displayName || 'Unknown member'}
                        </p>
                      )}
                    </div>
                    {canManage && (
                      <button
                        type="button"
                        onClick={() => handleDelete(tx.id)}
                        className="text-xs text-status-error hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

interface SummaryCardProps {
  label: string;
  amount: number;
  tone?: 'neutral' | 'success' | 'error';
}

/**
 * Small stat card used in the budget summary section.
 */
function SummaryCard({ label, amount, tone = 'neutral' }: SummaryCardProps) {
  const colorClass =
    tone === 'success'
      ? 'text-status-success'
      : tone === 'error'
        ? 'text-status-error'
        : 'text-neutral-900 dark:text-neutral-100';

  return (
    <div className="rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <p className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
        {label}
      </p>
      <p className={`mt-1 text-xl font-semibold ${colorClass}`}>
        {formatCurrency(amount)}
      </p>
    </div>
  );
}