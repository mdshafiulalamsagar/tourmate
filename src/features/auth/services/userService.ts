import type { User } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';

import { db } from '@/config/firebase';

/**
 * Firestore representation of a registered user profile.
 * Stored at `users/{uid}`.
 */
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: unknown;
  updatedAt: unknown;
}

/**
 * Ensures a `users/{uid}` document exists for the signed-in user.
 * - Creates the document on first sign-in.
 * - Updates only the profile fields that changed on subsequent sign-ins.
 */
export async function ensureUserProfile(user: User): Promise<void> {
  const userRef = doc(db, 'users', user.uid);
  const snapshot = await getDoc(userRef);

  const nextDisplayName = user.displayName ?? '';
  const nextEmail = user.email ?? '';
  const nextPhotoURL = user.photoURL ?? '';

  if (!snapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName: nextDisplayName,
      email: nextEmail,
      photoURL: nextPhotoURL,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return;
  }

  const existing = snapshot.data();
  const hasProfileChanged =
    existing.displayName !== nextDisplayName ||
    existing.email !== nextEmail ||
    existing.photoURL !== nextPhotoURL;

  if (hasProfileChanged) {
    await setDoc(
      userRef,
      {
        displayName: nextDisplayName,
        email: nextEmail,
        photoURL: nextPhotoURL,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
  }
}

/**
 * Fetches user profile documents for the given user ids.
 * Missing documents are skipped and callers handle them as needed.
 */
export async function getUsersByIds(ids: string[]): Promise<UserProfile[]> {
  if (ids.length === 0) return [];

  const results = await Promise.all(
    ids.map(async (id) => {
      const snapshot = await getDoc(doc(db, 'users', id));
      if (!snapshot.exists()) return null;
      const data = snapshot.data();

      const profile: UserProfile = {
        uid: id,
        displayName: data.displayName ?? '',
        email: data.email ?? '',
        photoURL: data.photoURL ?? '',
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
      return profile;
    }),
  );

  return results.filter((profile): profile is UserProfile => profile !== null);
}