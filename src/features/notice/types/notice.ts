import type { Timestamp } from 'firebase/firestore';

/**
 * Firestore representation of a room notice.
 * Stored at `rooms/{roomId}/notices/{noticeId}`.
 */
export interface Notice {
  id: string;
  title: string;
  body: string;
  /** Pinned notices are highlighted and sorted to the top. */
  pinned: boolean;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Fields required to create or update a notice.
 */
export interface NoticeInput {
  title: string;
  body: string;
}