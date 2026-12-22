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
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type {
  ChecklistCategory,
  ChecklistItem,
  CreateChecklistItemInput,
} from '../types/checklist';

/**
 * Normalizes the category string from Firestore.
 */
function parseCategory(value: unknown): ChecklistCategory {
  if (value === 'packing' || value === 'documents' || value === 'other') {
    return value;
  }
  return 'other';
}

/**
 * Maps a raw Firestore document into a typed ChecklistItem.
 */
function mapChecklistDoc(
  id: string,
  data: Record<string, unknown>,
): ChecklistItem {
  return {
    id,
    title: String(data.title ?? ''),
    category: parseCategory(data.category),
    completed: Boolean(data.completed ?? false),
    createdBy: String(data.createdBy ?? ''),
    completedBy: (data.completedBy as string | null) ?? null,
    completedAt: (data.completedAt as Timestamp | null) ?? null,
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}

/**
 * Subscribes to all checklist items in a room in real time.
 * Items are ordered by creation time ascending so the list stays stable.
 */
export function subscribeToChecklistItems(
  roomId: string,
  onChange: (items: ChecklistItem[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const itemsRef = collection(db, 'rooms', roomId, 'checklistItems');
  const ordered = query(itemsRef, orderBy('createdAt', 'asc'));

  return onSnapshot(
    ordered,
    (snapshot) => {
      const items = snapshot.docs.map((doc) =>
        mapChecklistDoc(doc.id, doc.data()),
      );
      onChange(items);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Adds a new item to the shared checklist.
 * Returns the id of the newly created document.
 */
export async function addChecklistItem(
  roomId: string,
  input: CreateChecklistItemInput,
  createdBy: string,
): Promise<string> {
  const itemsRef = collection(db, 'rooms', roomId, 'checklistItems');
  const docRef = await addDoc(itemsRef, {
    title: input.title.trim(),
    category: input.category,
    completed: false,
    createdBy,
    completedBy: null,
    completedAt: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Toggles the completed state of a checklist item.
 * Records who completed the item and when.
 */
export async function toggleChecklistItem(
  roomId: string,
  itemId: string,
  completed: boolean,
  userId: string,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId, 'checklistItems', itemId), {
    completed,
    completedBy: completed ? userId : null,
    completedAt: completed ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a checklist item from the room.
 */
export async function deleteChecklistItem(
  roomId: string,
  itemId: string,
): Promise<void> {
  await deleteDoc(doc(db, 'rooms', roomId, 'checklistItems', itemId));
}