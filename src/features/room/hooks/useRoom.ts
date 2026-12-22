import { useEffect, useState } from 'react';

import { subscribeToRoom } from '../services/roomService';
import type { Room } from '../types/room';

/**
 * Subscribes to a room document in real time.
 * Returns the room, a loading flag, and an error message if any.
 */
export function useRoom(roomId: string | undefined) {
  const [room, setRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!roomId) {
      setRoom(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToRoom(
      roomId,
      (nextRoom) => {
        setRoom(nextRoom);
        setLoading(false);
        if (!nextRoom) {
          setError('Room not found.');
        }
      },
      (err) => {
        setError(err.message);
        setLoading(false);
      },
    );

    return () => unsubscribe();
  }, [roomId]);

  return { room, loading, error };
}