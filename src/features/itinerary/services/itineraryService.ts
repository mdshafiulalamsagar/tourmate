import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type { CreateSpotInput, Spot, UpdateSpotInput } from '../types/spot';

/**
 * Maps a raw Firestore document into a typed Spot.
 */
function mapSpotDoc(id: string, data: Record<string, unknown>): Spot {
  return {
    id,
    name: String(data.name ?? ''),
    location: String(data.location ?? ''),
    plannedAt: (data.plannedAt as Timestamp | null) ?? null,
    notes: String(data.notes ?? ''),
    estimatedCost:
      data.estimatedCost === null || data.estimatedCost === undefined
        ? null
        : Number(data.estimatedCost),
    order: Number(data.order ?? 0),
    completed: Boolean(data.completed ?? false),
    completedAt: (data.completedAt as Timestamp | null) ?? null,
    createdBy: String(data.createdBy ?? ''),
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}

/**
 * Subscribes to all spots in a room in real time, ordered by `order` ascending.
 */
export function subscribeToSpots(
  roomId: string,
  onChange: (spots: Spot[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const spotsRef = collection(db, 'rooms', roomId, 'spots');
  const ordered = query(spotsRef, orderBy('order', 'asc'));

  return onSnapshot(
    ordered,
    (snapshot) => {
      const spots = snapshot.docs.map((doc) =>
        mapSpotDoc(doc.id, doc.data()),
      );
      onChange(spots);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Adds a new spot to the room. The spot is appended to the end of the roadmap.
 */
export async function addSpot(
  roomId: string,
  input: CreateSpotInput,
  createdBy: string,
  nextOrder: number,
): Promise<string> {
  const spotsRef = collection(db, 'rooms', roomId, 'spots');
  const docRef = await addDoc(spotsRef, {
    name: input.name.trim(),
    location: input.location.trim(),
    plannedAt: input.plannedAt,
    notes: input.notes.trim(),
    estimatedCost: input.estimatedCost,
    order: nextOrder,
    completed: false,
    completedAt: null,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Updates editable fields of an existing spot.
 */
export async function updateSpot(
  roomId: string,
  spotId: string,
  input: UpdateSpotInput,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId, 'spots', spotId), {
    name: input.name.trim(),
    location: input.location.trim(),
    plannedAt: input.plannedAt,
    notes: input.notes.trim(),
    estimatedCost: input.estimatedCost,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Marks a spot as completed or reverts the completed state.
 */
export async function setSpotCompleted(
  roomId: string,
  spotId: string,
  completed: boolean,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId, 'spots', spotId), {
    completed,
    completedAt: completed ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a spot from the room.
 */
export async function deleteSpot(
  roomId: string,
  spotId: string,
): Promise<void> {
  await deleteDoc(doc(db, 'rooms', roomId, 'spots', spotId));
}

/**
 * Rewrites the `order` field of every spot in a single atomic batch so
 * the roadmap appears in the given sequence for all connected members.
 */
export async function reorderSpots(
  roomId: string,
  orderedSpotIds: string[],
): Promise<void> {
  if (orderedSpotIds.length === 0) return;

  const batch = writeBatch(db);
  orderedSpotIds.forEach((spotId, index) => {
    batch.update(doc(db, 'rooms', roomId, 'spots', spotId), {
      order: index,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
}