import type { Timestamp } from 'firebase/firestore';

/**
 * Role assigned to a member inside a room.
 * Determines which actions the member is allowed to perform.
 */
export type MemberRole = 'leader' | 'treasurer' | 'planner' | 'member';

/**
 * Firestore representation of a tour room.
 * Stored at `rooms/{roomId}`.
 */
export interface Room {
  id: string;
  name: string;
  destination: string;
  startDate: Timestamp;
  endDate: Timestamp;
  coverPhotoURL: string | null;
  inviteCode: string;
  leaderId: string;
  memberIds: string[];
  memberRoles: Record<string, MemberRole>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Fields required to create a new room.
 * `memberIds`, `memberRoles`, and metadata are set automatically by the service.
 */
export interface CreateRoomInput {
  name: string;
  destination: string;
  startDate: Date;
  endDate: Date;
  coverPhotoURL?: string | null;
}