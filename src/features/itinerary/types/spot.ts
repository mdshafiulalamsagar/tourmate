import type { Timestamp } from 'firebase/firestore';

/**
 * Firestore representation of a planned tour spot.
 * Stored at `rooms/{roomId}/spots/{spotId}`.
 */
export interface Spot {
  id: string;
  name: string;
  location: string;
  /** Planned visit date/time. Null if not scheduled yet. */
  plannedAt: Timestamp | null;
  notes: string;
  /** Estimated cost for this spot. Null if not set. */
  estimatedCost: number | null;
  /** Manual ordering index within the room's roadmap. */
  order: number;
  completed: boolean;
  completedAt: Timestamp | null;
  createdBy: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Fields required to create a new spot.
 */
export interface CreateSpotInput {
  name: string;
  location: string;
  plannedAt: Date | null;
  notes: string;
  estimatedCost: number | null;
}

/**
 * Fields that can be updated on an existing spot.
 */
export interface UpdateSpotInput {
  name: string;
  location: string;
  plannedAt: Date | null;
  notes: string;
  estimatedCost: number | null;
}