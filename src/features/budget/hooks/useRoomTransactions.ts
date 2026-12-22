import { useEffect, useState } from 'react';

import { subscribeToTransactions } from '../services/budgetService';
import type { BudgetTransaction } from '../types/budget';

/**
 * Loads budget transactions for a room in real time.
 * Returns the transaction list, a loading flag, and an error message if any.
 */
export function useRoomTransactions(roomId: string | undefined) {
  const [transactions, setTransactions] = useState<BudgetTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToTransactions(
      roomId,
      (next) => {
        setTransactions(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return { transactions, loading, error };
}