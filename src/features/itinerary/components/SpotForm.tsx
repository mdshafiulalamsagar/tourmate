import { useState, type FormEvent } from 'react';

import { addSpot, updateSpot } from '../services/itineraryService';
import type { Spot } from '../types/spot';

interface SpotFormProps {
  roomId: string;
  /** Existing spot for edit mode, otherwise null for create mode. */
  spot: Spot | null;
  /** Next order value used only in create mode. */
  nextOrder: number;
  /** Current user id used only in create mode. */
  createdBy: string;
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Converts a Firestore Timestamp into a value usable by `<input type="datetime-local">`.
 * Returns an empty string if the timestamp is missing.
 */
function toLocalInputValue(value: Spot['plannedAt']): string {
  if (!value) return '';
  const date = value.toDate();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Form used by leader or planner to create or edit a spot.
 */
export function SpotForm({
  roomId,
  spot,
  nextOrder,
  createdBy,
  onDone,
  onCancel,
}: SpotFormProps) {
  const [name, setName] = useState(spot?.name ?? '');
  const [location, setLocation] = useState(spot?.location ?? '');
  const [plannedAt, setPlannedAt] = useState(toLocalInputValue(spot?.plannedAt ?? null));
  const [notes, setNotes] = useState(spot?.notes ?? '');
  const [estimatedCost, setEstimatedCost] = useState(
    spot?.estimatedCost !== null && spot?.estimatedCost !== undefined
      ? String(spot.estimatedCost)
      : '',
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Spot name is required.');
      return;
    }

    const parsedCost = estimatedCost.trim() === '' ? null : Number(estimatedCost);
    if (parsedCost !== null && (!Number.isFinite(parsedCost) || parsedCost < 0)) {
      setError('Estimated cost must be a non-negative number.');
      return;
    }

    const plannedDate = plannedAt ? new Date(plannedAt) : null;
    if (plannedDate && Number.isNaN(plannedDate.getTime())) {
      setError('Invalid planned date.');
      return;
    }

    setSubmitting(true);
    try {
      if (spot) {
        await updateSpot(roomId, spot.id, {
          name,
          location,
          plannedAt: plannedDate,
          notes,
          estimatedCost: parsedCost,
        });
      } else {
        await addSpot(
          roomId,
          {
            name,
            location,
            plannedAt: plannedDate,
            notes,
            estimatedCost: parsedCost,
          },
          createdBy,
          nextOrder,
        );
      }
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the spot.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-md border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900"
    >
      <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
        {spot ? 'Edit spot' : 'Add spot'}
      </h3>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="spot-name"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Spot name
          </label>
          <input
            id="spot-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ratargul Swamp Forest"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="spot-location"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Location
          </label>
          <input
            id="spot-location"
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Sylhet, Bangladesh"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="spot-planned"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Planned date and time
            </label>
            <input
              id="spot-planned"
              type="datetime-local"
              value={plannedAt}
              onChange={(e) => setPlannedAt(e.target.value)}
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>

          <div>
            <label
              htmlFor="spot-cost"
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Estimated cost (optional)
            </label>
            <input
              id="spot-cost"
              type="number"
              step="0.01"
              value={estimatedCost}
              onChange={(e) => setEstimatedCost(e.target.value)}
              placeholder="e.g. 300"
              className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="spot-notes"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Notes
          </label>
          <textarea
            id="spot-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Any reminders, ticket info, meeting point..."
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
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
            {submitting ? 'Saving...' : spot ? 'Save changes' : 'Add spot'}
          </button>
        </div>
      </div>
    </form>
  );
}