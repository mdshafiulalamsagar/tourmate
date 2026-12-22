import type { Timestamp } from 'firebase/firestore';

/**
 * Kind of budget entry.
 * - collection: money brought in from a specific member into the shared pool.
 * - expense: money spent out of the shared pool.
 */
export type TransactionType = 'collection' | 'expense';

/**
 * Firestore representation of a budget transaction.
 * Stored at `rooms/{roomId}/transactions/{transactionId}`.
 */
export interface BudgetTransaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  /** Member who contributed (only set for collection entries). */
  memberId: string | null;
  /** User who recorded the entry. */
  createdBy: string;
  createdAt: Timestamp;
}

/**
 * Input payload used when creating a new transaction.
 */
export interface CreateTransactionInput {
  type: TransactionType;
  amount: number;
  description: string;
  memberId: string | null;
}