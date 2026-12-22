import { useEffect, useState } from 'react';

import type { Room } from '../types/room';
import { subscribeToUserRooms } from '../services/roomService';

/**
 * Loads the rooms the given user belongs to and keeps them
 * synchronized with Firestore in real time.
 */
export function useUserRooms(userId: string | undefined) {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setRooms([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToUserRooms(
      userId,
      (nextRooms) => {
        setRooms(nextRooms);
        setLoading(false);
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [userId]);

  return { rooms, loading, error };
}