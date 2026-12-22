import { useState, type FormEvent } from 'react';

import { addNotice, updateNotice } from '../services/noticeService';
import type { Notice } from '../types/notice';

interface NoticeFormProps {
  roomId: string;
  /** Existing notice for edit mode, otherwise null for create mode. */
  notice: Notice | null;
  /** Current user id used only in create mode. */
  createdBy: string;
  onDone: () => void;
  onCancel: () => void;
}

/**
 * Form used to create or edit a notice.
 * Both title and body are required.
 */
export function NoticeForm({
  roomId,
  notice,
  createdBy,
  onDone,
  onCancel,
}: NoticeFormProps) {
  const [title, setTitle] = useState(notice?.title ?? '');
  const [body, setBody] = useState(notice?.body ?? '');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Title is required.');
      return;
    }

    if (!body.trim()) {
      setError('Message body is required.');
      return;
    }

    setSubmitting(true);
    try {
      if (notice) {
        await updateNotice(roomId, notice.id, { title, body });
      } else {
        await addNotice(roomId, { title, body }, createdBy);
      }
      onDone();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not save the notice.',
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
        {notice ? 'Edit notice' : 'Post a notice'}
      </h3>

      <div className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="notice-title"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Title
          </label>
          <input
            id="notice-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Meeting point changed"
            className="mt-1 w-full rounded-sm border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none focus:border-brand-primary dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
          />
        </div>

        <div>
          <label
            htmlFor="notice-body"
            className="block text-sm font-medium text-neutral-700 dark:text-neutral-300"
          >
            Message
          </label>
          <textarea
            id="notice-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder="Write the notice details here..."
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
            {submitting
              ? 'Saving...'
              : notice
                ? 'Save changes'
                : 'Post notice'}
          </button>
        </div>
      </div>
    </form>
  );
}