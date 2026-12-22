import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';

import { auth } from '@/config/firebase';
import { ensureUserProfile } from '../services/userService';
import { useAuthStore } from '../stores/authStore';

/**
 * Subscribes to Firebase Authentication state changes.
 * Synchronizes the current user with the Zustand auth store
 * and ensures a Firestore profile document exists for signed-in users.
 */
export function useAuthListener(): void {
  const setUser = useAuthStore((state) => state.setUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // Fire-and-forget profile creation so the UI is not blocked
        // if Firestore is temporarily unreachable.
        void ensureUserProfile(firebaseUser).catch((error) => {
          console.error('Failed to ensure user profile:', error);
        });
      }

      setInitialized(true);
    });

    // Clean up the listener when the component unmounts.
    return () => unsubscribe();
  }, [setUser, setInitialized]);
}