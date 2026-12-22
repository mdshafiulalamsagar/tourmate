import { useEffect, useState } from 'react';

import { subscribeToSpots } from '../services/itineraryService';
import type { Spot } from '../types/spot';

/**
 * Loads spots for a room in real time.
 * Returns the spot list, a loading flag, and an error message if any.
 */
export function useSpots(roomId: string | undefined) {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setSpots([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToSpots(
      roomId,
      (next) => {
        setSpots(next);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return { spots, loading, error };
}