import { useState, type FormEvent } from 'react';

import { updateRoomDetails } from '../services/roomService';
import type { Room } from '../types/room';

interface EditRoomFormProps {
  room: Room;
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Converts a Firestore Timestamp-like value into the `yyyy-mm-dd`
 * string expected by an `<input type="date">`.
 */
function toDateInputValue(value: unknown): string {
  if (value && typeof value === 'object' && 'toDate' in value) {
    const date = (value as { toDate: () => Date }).toDate();
    if (!Number.isNaN(date.getTime())) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  return '';
}

/**
 * Form used by the room leader to edit the room name, destination,
 * and travel dates.
 */
export function EditRoomForm({ room, onDone, onCancel }: EditRoomFormProps) {
  const [name, setName] = useState(room.name);
  const [destination, setDestination] = useState(room.destination);
  const [startDate, setStartDate] = useState(toDateInputValue(room.startDate));
  const [endDate, setEndDate] = useState(toDateInputValue(room.endDate));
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
      await updateRoomDetails(room.id, {
        name,
        destination,
        startDate: start,
        endDate: end,
      });
      onDone();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update the room.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
        Edit room
      </h2>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        Update the tour details. All room members will see the changes immediately.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="edit-room-name"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Room name
          </label>
          <input
            id="edit-room-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="edit-room-destination"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Destination
          </label>
          <input
            id="edit-room-destination"
            type="text"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="edit-room-start-date"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Start date
            </label>
            <input
              id="edit-room-start-date"
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div>
            <label
              htmlFor="edit-room-end-date"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              End date
            </label>
            <input
              id="edit-room-end-date"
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
            {submitting ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  );
}