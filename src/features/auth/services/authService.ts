import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';

import { auth } from '@/config/firebase';

// Reuse a single Google provider instance.
const googleProvider = new GoogleAuthProvider();

// Force account selection each time the user signs in.
googleProvider.setCustomParameters({ prompt: 'select_account' });

/**
 * Signs the user in with Google using a popup window.
 * Returns the authenticated Firebase user on success.
 */
export async function signInWithGoogle(): Promise<User> {
  const credential = await signInWithPopup(auth, googleProvider);
  return credential.user;
}

/**
 * Signs the current user out of Firebase Authentication.
 */
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}