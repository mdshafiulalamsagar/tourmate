import { useState } from 'react';

import { useAuthStore } from '@/features/auth/stores/authStore';
import type { Room } from '@/features/room/types/room';
import { useChecklistItems } from '../hooks/useChecklistItems';
import {
  deleteChecklistItem,
  toggleChecklistItem,
} from '../services/checklistService';
import type { ChecklistCategory, ChecklistItem } from '../types/checklist';
import { ChecklistForm } from './ChecklistForm';

interface ChecklistScreenProps {
  room: Room;
}

type FilterKey = 'all' | ChecklistCategory;

/**
 * Returns a human-readable category label.
 */
function formatCategory(category: ChecklistCategory): string {
  if (category === 'packing') return 'Packing';
  if (category === 'documents') return 'Documents';
  return 'Other';
}

/**
 * Shared checklist section of a room.
 * Any member can add items and toggle their completed state.
 * Only the item author or the room leader can delete an item.
 */
export function ChecklistScreen({ room }: ChecklistScreenProps) {
  const user = useAuthStore((state) => state.user);
  const { items, loading, error } = useChecklistItems(room.id);
  const [filter, setFilter] = useState<FilterKey>('all');
  const [showForm, setShowForm] = useState(false);

  const isLeader = user?.uid === room.leaderId;

  const filteredItems =
    filter === 'all' ? items : items.filter((item) => item.category === filter);

  const completedCount = items.filter((item) => item.completed).length;
  const totalCount = items.length;
  const progressPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  async function handleToggle(item: ChecklistItem) {
    if (!user) return;
    try {
      await toggleChecklistItem(room.id, item.id, !item.completed, user.uid);
    } catch (err) {
      console.error('Failed to update checklist item:', err);
    }
  }

  async function handleDelete(item: ChecklistItem) {
    const confirmed = window.confirm(`Delete "${item.title}" from the checklist?`);
    if (!confirmed) return;
    try {
      await deleteChecklistItem(room.id, item.id);
    } catch (err) {
      console.error('Failed to delete checklist item:', err);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-md border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              Checklist progress
            </p>
            <p className="mt-1 text-sm font-medium text-neutral-900 dark:text-neutral-100">
              {completedCount} of {totalCount} items ready
            </p>
          </div>
          <span className="text-2xl font-semibold text-brand-primary">
            {progressPercent}%
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-sm bg-neutral-200 dark:bg-neutral-800">
          <div
            className="h-full bg-brand-primary transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <FilterButton
            active={filter === 'all'}
            onClick={() => setFilter('all')}
          >
            All
          </FilterButton>
          <FilterButton
            active={filter === 'packing'}
            onClick={() => setFilter('packing')}
          >
            Packing
          </FilterButton>
          <FilterButton
            active={filter === 'documents'}
            onClick={() => setFilter('documents')}
          >
            Documents
          </FilterButton>
          <FilterButton
            active={filter === 'other'}
            onClick={() => setFilter('other')}
          >
            Other
          </FilterButton>
        </div>

        {user && !showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-sm bg-brand-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-secondary"
          >
            Add item
          </button>
        )}
      </div>

      {showForm && user && (
        <ChecklistForm
          roomId={room.id}
          createdBy={user.uid}
          onDone={() => setShowForm(false)}
          onCancel={() => setShowForm(false)}
        />
      )}

      <section>
        <div className="rounded-md border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
          {loading && (
            <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
              Loading checklist...
            </p>
          )}

          {error && <p className="p-4 text-sm text-status-error">{error}</p>}

          {!loading && !error && filteredItems.length === 0 && (
            <p className="p-4 text-sm text-neutral-600 dark:text-neutral-400">
              {items.length === 0
                ? 'No checklist items yet. Add the first item.'
                : 'No items in this category.'}
            </p>
          )}

          {!loading && !error && filteredItems.length > 0 && (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredItems.map((item) => {
                const canDelete = isLeader || item.createdBy === user?.uid;

                return (
                  <li
                    key={item.id}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={item.completed}
                        onChange={() => handleToggle(item)}
                        className="mt-1 h-4 w-4 rounded border-neutral-300 accent-brand-primary dark:border-neutral-700"
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            item.completed
                              ? 'text-neutral-500 line-through dark:text-neutral-500'
                              : 'text-neutral-900 dark:text-neutral-100'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-500">
                          {formatCategory(item.category)}
                        </p>
                      </div>
                    </label>

                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="text-xs text-status-error hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  children: string;
}

/**
 * Small pill button used for checklist category filtering.
 */
function FilterButton({ active, onClick, children }: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-sm border px-3 py-1.5 text-xs font-medium transition ${
        active
          ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
          : 'border-neutral-300 text-neutral-700 hover:bg-neutral-100 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800'
      }`}
    >
      {children}
    </button>
  );
}