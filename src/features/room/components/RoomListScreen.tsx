import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '@/shared/components/ThemeToggle';

import { signOut } from '@/features/auth/services/authService';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { useUserRooms } from '../hooks/useUserRooms';
import type { Room } from '../types/room';
import { CreateRoomForm } from './CreateRoomForm';
import { JoinRoomForm } from './JoinRoomForm';

/**
 * Formats a Firestore Timestamp into a readable date string.
 * Handles values that may not yet be resolved (e.g. serverTimestamp).
 */
function formatRoomDate(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const date = (value as { toDate: () => Date }).toDate();
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return '-';
}

type FormMode = 'none' | 'create' | 'join';

/**
 * Dashboard screen for authenticated users.
 * Lists all rooms the user belongs to and allows creating
 * a new one or joining an existing one via invite code.
 */
export function RoomListScreen() {
  const user = useAuthStore((state) => state.user);
  const { rooms, loading, error } = useUserRooms(user?.uid);
  const [mode, setMode] = useState<FormMode>('none');
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="min-h-screen bg-surface-light p-6 dark:bg-surface-dark">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-brand-primary">
              TourMate
            </h1>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              Signed in as {user?.email ?? 'unknown user'}
            </p>
          </div>
          <div className="flex items-center gap-2 self-start">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="rounded-sm border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-60 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              {signingOut ? 'Signing out...' : 'Sign out'}
            </button>
          </div>
        </header>

        <section className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
              Your rooms
            </h2>
            {mode === 'none' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('join')}
                  className="rounded-sm border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  Join room
                </button>
                <button
                  type="button"
                  onClick={() => setMode('create')}
                  className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary"
                >
                  Create room
                </button>
              </div>
            )}
          </div>

          {mode === 'create' && user && (
            <div className="mt-4">
              <CreateRoomForm
                leaderId={user.uid}
                onCreated={() => setMode('none')}
                onCancel={() => setMode('none')}
              />
            </div>
          )}

          {mode === 'join' && user && (
            <div className="mt-4">
              <JoinRoomForm
                userId={user.uid}
                onJoined={() => setMode('none')}
                onCancel={() => setMode('none')}
              />
            </div>
          )}

          <div className="mt-6">
            {loading && (
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                Loading rooms...
              </p>
            )}

            {error && (
              <p className="rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
                {error}
              </p>
            )}

            {!loading && !error && rooms.length === 0 && mode === 'none' && (
              <div className="rounded-md border border-dashed border-neutral-300 p-8 text-center dark:border-neutral-700">
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  No rooms yet. Create a room or join one with an invite code.
                </p>
              </div>
            )}

            {!loading && rooms.length > 0 && (
              <ul className="space-y-3">
                {rooms.map((room) => (
                  <RoomListItem key={room.id} room={room} currentUserId={user?.uid} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

/**
 * Single room card shown in the room list.
 * Clicking the card opens the room detail screen.
 */
/**
 * Returns a capitalized label for a member role.
 */
function formatRoleLabel(role: string | undefined): string {
  if (!role) return 'Member';
  return role.charAt(0).toUpperCase() + role.slice(1);
}

/**
 * Single room card shown in the room list.
 * Clicking the card opens the room detail screen.
 */
function RoomListItem({
  room,
  currentUserId,
}: {
  room: Room;
  currentUserId: string | undefined;
}) {
  const role = currentUserId ? room.memberRoles[currentUserId] : undefined;

  return (
    <li>
      <Link
        to={`/rooms/${room.id}`}
        className="block rounded-md border border-neutral-200 bg-white p-4 shadow-sm transition hover:border-brand-primary dark:border-neutral-800 dark:bg-neutral-900"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              {room.name}
            </h3>
            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
              {room.destination}
            </p>
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-500">
              {formatRoomDate(room.startDate)} - {formatRoomDate(room.endDate)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className="rounded-sm bg-neutral-100 px-2 py-1 text-xs font-mono text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              {room.inviteCode}
            </span>
            <span className="rounded-sm bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
              {formatRoleLabel(role)}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}