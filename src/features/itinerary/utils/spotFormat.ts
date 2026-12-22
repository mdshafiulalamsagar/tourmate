import type { Timestamp } from 'firebase/firestore';

/**
 * Formats a Firestore Timestamp into a short, readable date and time.
 * Returns an empty string when the value is missing.
 */
export function formatPlannedAt(value: Timestamp | null): string {
  if (!value) return '';
  const date = value.toDate();
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}