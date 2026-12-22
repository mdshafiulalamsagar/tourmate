import { useEffect, useState } from 'react';

import { subscribeToChecklistItems } from '../services/checklistService';
import type { ChecklistItem } from '../types/checklist';

/**
 * Loads checklist items for a room in real time.
 * Returns the item list, a loading flag, and an error message if any.
 */
export function useChecklistItems(roomId: string | undefined) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToChecklistItems(
      roomId,
      (next) => {
        setItems(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return { items, loading, error };
}