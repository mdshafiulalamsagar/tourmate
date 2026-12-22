import { useEffect, useState } from 'react';

import { subscribeToNotices } from '../services/noticeService';
import type { Notice } from '../types/notice';

/**
 * Loads notices for a room in real time.
 * Returns the notice list, a loading flag, and an error message if any.
 */
export function useNotices(roomId: string | undefined) {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setNotices([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToNotices(
      roomId,
      (next) => {
        setNotices(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return { notices, loading, error };
}