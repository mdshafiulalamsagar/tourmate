import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  type DocumentSnapshot,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/config/firebase';
import type { CreateRoomInput, MemberRole, Room } from '../types/room';

// Characters used in invite codes. Removed ambiguous characters
// (0, 1, I, L, O) so codes are easier to read and share.
const INVITE_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const INVITE_CODE_LENGTH = 8;
const INVITE_CODE_MAX_ATTEMPTS = 5;

// Subcollections that must be removed when a room is deleted.
const ROOM_SUBCOLLECTIONS = [
  'transactions',
  'spots',
  'notices',
  'checklistItems',
];

/**
 * Generates a random invite code using an unambiguous character set.
 */
function generateInviteCode(): string {
  let code = '';
  for (let i = 0; i < INVITE_CODE_LENGTH; i++) {
    const index = Math.floor(Math.random() * INVITE_CODE_ALPHABET.length);
    code += INVITE_CODE_ALPHABET[index];
  }
  return code;
}

/**
 * Checks whether the given invite code is already in use.
 * Uses a direct document lookup in the `inviteCodes` collection so that
 * the `rooms` collection does not need to be queryable by non-members.
 */
async function isInviteCodeTaken(code: string): Promise<boolean> {
  const snapshot = await getDoc(doc(db, 'inviteCodes', code));
  return snapshot.exists();
}

/**
 * Generates a unique invite code by retrying until an unused code is found.
 * Throws if no unique code could be produced within the retry limit.
 */
async function generateUniqueInviteCode(): Promise<string> {
  for (let attempt = 0; attempt < INVITE_CODE_MAX_ATTEMPTS; attempt++) {
    const code = generateInviteCode();
    const taken = await isInviteCodeTaken(code);
    if (!taken) {
      return code;
    }
  }
  throw new Error('Could not generate a unique invite code. Please try again.');
}

/**
 * Maps a Firestore room document snapshot into a typed Room object.
 * Returns null if the document does not exist.
 */
function mapRoomSnapshot(snapshot: DocumentSnapshot): Room | null {
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  if (!data) return null;

  return {
    id: snapshot.id,
    name: data.name,
    destination: data.destination,
    startDate: data.startDate as Timestamp,
    endDate: data.endDate as Timestamp,
    coverPhotoURL: data.coverPhotoURL ?? null,
    inviteCode: data.inviteCode,
    leaderId: data.leaderId,
    memberIds: data.memberIds ?? [],
    memberRoles: data.memberRoles ?? {},
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}

/**
 * Creates a new room owned by the given leader.
 * The room document and the invite code mirror document are created
 * atomically using a batch write.
 * Returns the id of the newly created room.
 */
export async function createRoom(
  input: CreateRoomInput,
  leaderId: string,
): Promise<string> {
  const inviteCode = await generateUniqueInviteCode();

  const memberRoles: Record<string, MemberRole> = {
    [leaderId]: 'leader',
  };

  const roomRef = doc(collection(db, 'rooms'));
  const inviteRef = doc(db, 'inviteCodes', inviteCode);

  const batch = writeBatch(db);
  batch.set(roomRef, {
    name: input.name.trim(),
    destination: input.destination.trim(),
    startDate: input.startDate,
    endDate: input.endDate,
    coverPhotoURL: input.coverPhotoURL ?? null,
    inviteCode,
    leaderId,
    memberIds: [leaderId],
    memberRoles,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(inviteRef, {
    roomId: roomRef.id,
    createdAt: serverTimestamp(),
  });

  await batch.commit();
  return roomRef.id;
}

/**
 * Fetches a single room by its id.
 * Returns null if the room does not exist.
 */
export async function getRoomById(roomId: string): Promise<Room | null> {
  const snapshot = await getDoc(doc(db, 'rooms', roomId));
  return mapRoomSnapshot(snapshot);
}

/**
 * Subscribes to all rooms the given user is a member of.
 * Calls `onChange` whenever the room list changes.
 * Returns an unsubscribe function to stop listening.
 */
export function subscribeToUserRooms(
  userId: string,
  onChange: (rooms: Room[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const roomsRef = collection(db, 'rooms');
  const userRoomsQuery = query(
    roomsRef,
    where('memberIds', 'array-contains', userId),
  );

  return onSnapshot(
    userRoomsQuery,
    (snapshot) => {
      const rooms = snapshot.docs
        .map((doc) => mapRoomSnapshot(doc))
        .filter((room): room is Room => room !== null);
      onChange(rooms);
    },
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Subscribes to a single room document in real time.
 * Emits null when the room does not exist.
 */
export function subscribeToRoom(
  roomId: string,
  onChange: (room: Room | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const roomRef = doc(db, 'rooms', roomId);

  return onSnapshot(
    roomRef,
    (snapshot) => onChange(mapRoomSnapshot(snapshot)),
    (error) => {
      if (onError) onError(error);
    },
  );
}

/**
 * Updates the role of a member inside a room.
 * The leader role cannot be reassigned through this function.
 */
export async function updateMemberRole(
  roomId: string,
  memberId: string,
  role: MemberRole,
): Promise<void> {
  if (role === 'leader') {
    throw new Error('Leader role cannot be assigned to another member.');
  }

  await updateDoc(doc(db, 'rooms', roomId), {
    [`memberRoles.${memberId}`]: role,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Looks up a room by invite code and adds the given user as a member.
 * The room document itself is not read here, because non-members do not
 * have read access to `rooms/{roomId}`. The join is performed through
 * the invite code mirror document and a direct update on the room.
 * Returns the id of the joined room.
 */
export async function joinRoomByInviteCode(
  inviteCode: string,
  userId: string,
): Promise<string> {
  const normalized = inviteCode.trim().toUpperCase();

  if (!normalized) {
    throw new Error('Invite code is required.');
  }

  const inviteSnap = await getDoc(doc(db, 'inviteCodes', normalized));

  if (!inviteSnap.exists()) {
    throw new Error('No room found with this invite code.');
  }

  const roomId = inviteSnap.data().roomId as string | undefined;
  if (!roomId) {
    throw new Error('Invalid invite code entry.');
  }

  try {
    await updateDoc(doc(db, 'rooms', roomId), {
      memberIds: arrayUnion(userId),
      [`memberRoles.${userId}`]: 'member',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: string }).code === 'permission-denied'
    ) {
      throw new Error('You are already a member of this room.');
    }
    throw error;
  }

  return roomId;
}

/**
 * Updates the editable details of an existing room.
 * Intended for use by the room leader.
 */
export async function updateRoomDetails(
  roomId: string,
  input: CreateRoomInput,
): Promise<void> {
  await updateDoc(doc(db, 'rooms', roomId), {
    name: input.name.trim(),
    destination: input.destination.trim(),
    startDate: input.startDate,
    endDate: input.endDate,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Deletes a room together with its subcollections and invite code mirror.
 * Intended for use by the room leader.
 */
export async function deleteRoom(
  roomId: string,
  inviteCode: string,
): Promise<void> {
  // Remove every document inside each known subcollection in batches.
  for (const subcollectionName of ROOM_SUBCOLLECTIONS) {
    const snapshot = await getDocs(
      collection(db, 'rooms', roomId, subcollectionName),
    );

    const docs = snapshot.docs;
    for (let i = 0; i < docs.length; i += 400) {
      const batch = writeBatch(db);
      docs.slice(i, i + 400).forEach((docSnapshot) => {
        batch.delete(docSnapshot.ref);
      });
      await batch.commit();
    }
  }

  // Remove the invite code mirror first while the room document still exists,
  // because the security rules check the room leader for this deletion.
  if (inviteCode) {
    await deleteDoc(doc(db, 'inviteCodes', inviteCode));
  }

  // Finally remove the room document itself.
  await deleteDoc(doc(db, 'rooms', roomId));
}