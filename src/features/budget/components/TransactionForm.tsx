import { useState, type FormEvent } from 'react';

import type { UserProfile } from '@/features/auth/services/userService';
import { useAuthStore } from '@/features/auth/stores/authStore';
import type { Room } from '@/features/room/types/room';
import { addTransaction } from '../services/budgetService';
import type { TransactionType } from '../types/budget';

interface TransactionFormProps {
  room: Room;
  members: UserProfile[];
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Form used by leader or treasurer to record a budget transaction.
 * - Collection: money received from a specific member into the pool.
 * - Expense: money spent out of the pool.
 */
export function TransactionForm({
  room,
  members,
  onDone,
  onCancel,
}: TransactionFormProps) {
  const user = useAuthStore((state) => state.user);
  const [type, setType] = useState<TransactionType>('collection');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [memberId, setMemberId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Amount must be a positive number.');
      return;
    }

    if (!description.trim()) {
      setError('Description is required.');
      return;
    }

    if (type === 'collection' && !memberId) {
      setError('Please select the member who contributed.');
      return;
    }

    if (!user) return;

    setSubmitting(true);
    try {
      await addTransaction(
        room.id,
        {
          type,
          amount: parsedAmount,
          description,
          memberId: type === 'collection' ? memberId : null,
        },
        user.uid,
      );
      onDone();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save the transaction.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
        Add transaction
      </h3>

      <div className="mt-4 space-y-4">
        <div>
          <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
            Type
          </p>
          <div className="mt-1 flex gap-2">
            <button
              type="button"
              onClick={() => setType('collection')}
              className={`flex-1 rounded-sm border px-3 py-2 text-sm font-medium transition ${
                type === 'collection'
                  ? 'border-status-success bg-status-success/10 text-status-success'
                  : 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
              }`}
            >
              Collection
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`flex-1 rounded-sm border px-3 py-2 text-sm font-medium transition ${
                type === 'expense'
                  ? 'border-status-error bg-status-error/10 text-status-error'
                  : 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
              }`}
            >
              Expense
            </button>
          </div>
        </div>

        {type === 'collection' && (
          <div>
            <label
              htmlFor="tx-member"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              From member
            </label>
            <select
              id="tx-member"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            >
              <option value="">Select member</option>
              {members.map((member) => (
                <option key={member.uid} value={member.uid}>
                  {member.displayName || member.email || 'Unknown member'}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="tx-amount"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Amount
          </label>
          <input
            id="tx-amount"
            type="number"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="e.g. 500"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="tx-description"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Description
          </label>
          <input
            id="tx-description"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              type === 'collection'
                ? 'e.g. Initial contribution'
                : 'e.g. Hotel booking'
            }
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        {error && (
          <p className="rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-sm border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-60 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  );
}