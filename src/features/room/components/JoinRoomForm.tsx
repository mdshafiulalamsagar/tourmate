import { useState, type FormEvent } from 'react';

import { joinRoomByInviteCode } from '../services/roomService';

interface JoinRoomFormProps {
  userId: string;
  onJoined: () => void;
  onCancel: () => void;
}

/**
 * Form used to join an existing room using an invite code.
 * The code is normalized to uppercase before lookup.
 */
export function JoinRoomForm({
  userId,
  onJoined,
  onCancel,
}: JoinRoomFormProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!code.trim()) {
      setError('Please enter an invite code.');
      return;
    }

    setSubmitting(true);
    try {
      await joinRoomByInviteCode(code, userId);
      onJoined();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not join the room.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Join a room
      </h2>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        Enter the invite code shared by the tour leader.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="invite-code"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Invite code
          </label>
          <input
            id="invite-code"
            type="text"
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="e.g. A7K3P9X2"
            maxLength={8}
            autoComplete="off"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-center text-lg font-mono tracking-widest text-neutral-900 uppercase outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        {error && (
          <p className="rounded-sm border border-status-error px-3 py-2 text-sm text-status-error">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-sm border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-neutral-100 disabled:opacity-60 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Joining...' : 'Join room'}
          </button>
        </div>
      </form>
    </section>
  );
}