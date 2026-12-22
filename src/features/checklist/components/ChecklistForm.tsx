import { useState, type FormEvent } from 'react';

import { addChecklistItem } from '../services/checklistService';
import type { ChecklistCategory } from '../types/checklist';

interface ChecklistFormProps {
  roomId: string;
  createdBy: string;
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Form used by any room member to add an item to the shared checklist.
 */
export function ChecklistForm({
  roomId,
  createdBy,
  onDone,
  onCancel,
}: ChecklistFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ChecklistCategory>('packing');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Item title is required.');
      return;
    }

    setSubmitting(true);
    try {
      await addChecklistItem(roomId, { title, category }, createdBy);
      onDone();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not add the item.',
      );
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
        Add checklist item
      </h3>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="checklist-title"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Item
          </label>
          <input
            id="checklist-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Passport or Power bank"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="checklist-category"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Category
          </label>
          <select
            id="checklist-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as ChecklistCategory)}
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          >
            <option value="packing">Packing</option>
            <option value="documents">Documents</option>
            <option value="other">Other</option>
          </select>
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
            {submitting ? 'Adding...' : 'Add item'}
          </button>
        </div>
      </div>
    </form>
  );
}