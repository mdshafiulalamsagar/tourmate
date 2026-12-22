import type { Timestamp } from 'firebase/firestore';

/**
 * Category used to group checklist items.
 */
export type ChecklistCategory = 'packing' | 'documents' | 'other';

/**
 * Firestore representation of a shared checklist item.
 * Stored at `rooms/{roomId}/checklistItems/{itemId}`.
 */
export interface ChecklistItem {
  id: string;
  title: string;
  category: ChecklistCategory;
  completed: boolean;
  createdBy: string;
  completedBy: string | null;
  completedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Input payload used when creating a checklist item.
 */
export interface CreateChecklistItemInput {
  title: string;
  category: ChecklistCategory;
}