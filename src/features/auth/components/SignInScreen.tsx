import { useState } from 'react';

import { signInWithGoogle } from '../services/authService';
import { useAuthStore } from '../stores/authStore';

/**
 * Converts a Firebase Auth error into a user-friendly message.
 * Falls back to a generic message for unknown errors.
 */
function getReadableAuthError(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code?: unknown }).code);
    switch (code) {
      case 'auth/popup-closed-by-user':
        return 'Sign-in was cancelled. Please try again.';
      case 'auth/popup-blocked':
        return 'Your browser blocked the sign-in popup. Allow popups for this site and try again.';
      case 'auth/network-request-failed':
        return 'Network error. Check your connection and try again.';
      case 'auth/unauthorized-domain':
        return 'This domain is not authorized for Google sign-in in Firebase.';
      default:
        return 'Sign-in failed. Please try again.';
    }
  }
  return 'Sign-in failed. Please try again.';
}

/**
 * Landing screen shown to unauthenticated users.
 * Provides the Google sign-in entry point.
 */
export function SignInScreen() {
  const [error, setError] = useState<string | null>(null);
  const authLoading = useAuthStore((state) => state.authLoading);
  const setAuthLoading = useAuthStore((state) => state.setAuthLoading);

  async function handleGoogleSignIn() {
    setError(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(getReadableAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-light p-6 dark:bg-surface-dark">
      <section className="w-full max-w-md rounded-md border border-neutral-200 bg-white p-8 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
        <h1 className="text-2xl font-semibold text-brand-primary">TourMate</h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          Plan tours, track shared budgets, and coordinate with your group in one place.
        </p>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={authLoading}
          className="mt-6 w-full rounded-md bg-brand-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {authLoading ? 'Signing in...' : 'Continue with Google'}
        </button>

        {error && (
          <p className="mt-4 rounded-md border border-status-error px-3 py-2 text-sm text-status-error">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}