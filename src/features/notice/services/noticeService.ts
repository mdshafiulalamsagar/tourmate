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
import type { Notice, NoticeInput } from '../types/notice';

/**
 * Maps a raw Firestore document into a typed Notice.
 */
function mapNoticeDoc(id: string, data: Record<string, unknown>): Notice {
  return {
    id,
    title: String(data.title ?? ''),
    body: String(data.body ?? ''),
    pinned: Boolean(data.pinned ?? false),
    createdBy: String(data.createdBy ?? ''),
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}

/**
 * Subscribes to all notices in a room in real time.
 * The list is sorted client-side with pinned notices first,
 * then by most recent first.
 */
export function subscribeToNotices(
  roomId: string,
  onChange: (notices: Notice[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const noticesRef = collection(db, 'rooms', roomId, 'notices');
  const ordered = query(noticesRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    ordered,
    (snapshot) => {
      const notices = snapshot.docs.map((doc) =>
        mapNoticeDoc(doc.id, doc.data()),
      );

      notices.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        const aTime = a.createdAt?.toMillis?.() ?? 0;
        const bTime = b.createdAt?.toMillis?.() ?? 0;
        return bTime - aTime;
      });

      onChange(notices);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Creates a new notice in the room.
 * Returns the id of the newly created notice.
 */
export async function addNotice(
  roomId: string,
  input: NoticeInput,
  createdBy: string,
): Promise<string> {
  const noticesRef = collection(db, 'rooms', roomId, 'notices');
  const docRef = await addDoc(noticesRef, {
    title: input.title.trim(),
    body: input.body.trim(),
    pinned: false,
    createdBy,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Updates the title and body of an existing notice.
 */
export async function updateNotice(
  roomId: string,
  noticeId: string,
  input: NoticeInput,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId, 'notices', noticeId), {
    title: input.title.trim(),
    body: input.body.trim(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Pins or unpins a notice.
 */
export async function setNoticePinned(
  roomId: string,
  noticeId: string,
  pinned: boolean,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId, 'notices', noticeId), {
    pinned,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a notice from the room.
 */
export async function deleteNotice(
  roomId: string,
  noticeId: string,
): Promise<void> {
  await deleteDoc(doc(db, 'rooms', roomId, 'notices', noticeId));
}