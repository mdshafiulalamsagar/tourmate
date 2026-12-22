import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type { BudgetTransaction, CreateTransactionInput } from '../types/budget';

/**
 * Maps a raw Firestore document into a typed BudgetTransaction.
 */
function mapTransactionDoc(
  id: string,
  data: Record<string, unknown>,
): BudgetTransaction {
  return {
    id,
    type: data.type === 'expense' ? 'expense' : 'collection',
    amount: Number(data.amount ?? 0),
    description: String(data.description ?? ''),
    memberId: (data.memberId as string | null) ?? null,
    createdBy: String(data.createdBy ?? ''),
    createdAt: data.createdAt as Timestamp,
  };
}

/**
 * Subscribes to all budget transactions for a room in real time.
 * Newest entries appear first.
 */
export function subscribeToTransactions(
  roomId: string,
  onChange: (transactions: BudgetTransaction[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const txRef = collection(db, 'rooms', roomId, 'transactions');
  const ordered = query(txRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    ordered,
    (snapshot) => {
      const transactions = snapshot.docs.map((doc) =>
        mapTransactionDoc(doc.id, doc.data()),
      );
      onChange(transactions);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Adds a new budget transaction to the room.
 * Returns the id of the newly created document.
 */
export async function addTransaction(
  roomId: string,
  input: CreateTransactionInput,
  createdBy: string,
): Promise<string> {
  const txRef = collection(db, 'rooms', roomId, 'transactions');
  const docRef = await addDoc(txRef, {
    type: input.type,
    amount: input.amount,
    description: input.description.trim(),
    memberId: input.type === 'collection' ? input.memberId : null,
    createdBy,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Deletes a budget transaction from the room.
 */
export async function deleteTransaction(
  roomId: string,
  transactionId: string,
): Promise<void> {
  await deleteDoc(doc(db, 'rooms', roomId, 'transactions', transactionId));
}