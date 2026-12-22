import { useState, type FormEvent } from 'react';

import { createRoom } from '../services/roomService';

interface CreateRoomFormProps {
  leaderId: string;
  onCreated: () => void;
  onCancel: () => void;
}

/**
 * Form used by the tour leader to create a new room.
 * Validates required fields and date ordering before submitting.
 */
export function CreateRoomForm({
  leaderId,
  onCreated,
  onCancel,
}: CreateRoomFormProps) {
  const [name, setName] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim() || !destination.trim() || !startDate || !endDate) {
      setError('All fields are required.');
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      setError('Please select valid dates.');
      return;
    }

    if (end < start) {
      setError('End date must be on or after the start date.');
      return;
    }

    setSubmitting(true);
    try {
      await createRoom(
        {
          name,
          destination,
          startDate: start,
          endDate: end,
        },
        leaderId,
      );
      onCreated();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not create the room.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Create a new room
      </h2>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        Fill in the tour details. You will be added as the leader automatically.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="room-name"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Room name
          </label>
          <input
            id="room-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Sylhet Trip 2025"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="room-destination"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Destination
          </label>
          <input
            id="room-destination"
            type="text"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. Sylhet, Bangladesh"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="room-start-date"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Start date
            </label>
            <input
              id="room-start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div>
            <label
              htmlFor="room-end-date"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              End date
            </label>
            <input
              id="room-end-date"
              type="date"
              value={endDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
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
            {submitting ? 'Creating...' : 'Create room'}
          </button>
        </div>
      </form>
    </section>
  );
}